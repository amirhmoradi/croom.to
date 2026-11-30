/*
 * The two modules Microsoft's calling library (@azure/communication-calling, dist/sdk.bundle.js) expects beside it when it is loaded
 * by a <script> tag: its UMD wrapper reads them from globalThis.logger$1 (@azure/logger) and globalThis.communicationCommon
 * (@azure/communication-common). The room has no bundler, so it provides the parts the library imports: AzureLogger and
 * createClientLogger, and the eight identifier functions.
 *
 * The identifier functions follow @azure/communication-common 2.5.0, src/identifierModels.ts:
 * Copyright (c) Microsoft Corporation. Licensed under the MIT License.
 */
(function () {
  "use strict";

  const LEVELS = ["verbose", "info", "warning", "error"];
  let level = "warning";

  function debuggerFor(namespace, severity) {
    const log = function (...args) {
      if (!log.enabled) return;
      log.log(`${namespace}:`, ...args);
    };
    log.namespace = namespace;
    log.enabled = LEVELS.indexOf(severity) >= LEVELS.indexOf(level);
    log.log = (...args) => AzureLogger.log(...args);
    log.destroy = () => true;
    log.extend = (child) => debuggerFor(`${namespace}:${child}`, severity);
    return log;
  }

  const AzureLogger = function (...args) { AzureLogger.log(...args); };
  AzureLogger.namespace = "azure";
  AzureLogger.enabled = true;
  AzureLogger.log = (...args) => {
    const text = args.map((a) => (typeof a === "string" ? a : (() => { try { return JSON.stringify(a); } catch (e) { return String(a); } })())).join(" ");
    (console.warn || console.log).call(console, text.slice(0, 2000));
  };
  AzureLogger.destroy = () => true;
  AzureLogger.extend = (child) => debuggerFor(`azure:${child}`, "warning");

  function createClientLogger(namespace) {
    return {
      verbose: debuggerFor(`azure:${namespace}:verbose`, "verbose"),
      info: debuggerFor(`azure:${namespace}:info`, "info"),
      warning: debuggerFor(`azure:${namespace}:warning`, "warning"),
      error: debuggerFor(`azure:${namespace}:error`, "error"),
    };
  }

  const isCommunicationUserIdentifier = (id) => typeof id.communicationUserId === "string";
  const isPhoneNumberIdentifier = (id) => typeof id.phoneNumber === "string";
  const isMicrosoftTeamsUserIdentifier = (id) => typeof id.microsoftTeamsUserId === "string";
  const isMicrosoftTeamsAppIdentifier = (id) => typeof id.teamsAppId === "string";
  const isTeamsExtensionUserIdentifier = (id) =>
    typeof id.userId === "string" && typeof id.tenantId === "string" && typeof id.resourceId === "string";
  const isUnknownIdentifier = (id) => typeof id.id === "string";

  function getIdentifierKind(id) {
    if (isCommunicationUserIdentifier(id)) return { ...id, kind: "communicationUser" };
    if (isPhoneNumberIdentifier(id)) return { ...id, kind: "phoneNumber" };
    if (isMicrosoftTeamsUserIdentifier(id)) return { ...id, kind: "microsoftTeamsUser" };
    if (isMicrosoftTeamsAppIdentifier(id)) return { ...id, kind: "microsoftTeamsApp" };
    if (isTeamsExtensionUserIdentifier(id)) return { ...id, kind: "teamsExtensionUser" };
    return { ...id, kind: "unknown" };
  }

  function getIdentifierRawId(identifier) {
    const id = getIdentifierKind(identifier);
    switch (id.kind) {
      case "communicationUser":
        return id.communicationUserId;
      case "microsoftTeamsUser":
        if (id.rawId) return id.rawId;
        if (id.isAnonymous) return `8:teamsvisitor:${id.microsoftTeamsUserId}`;
        if (id.cloud === "dod") return `8:dod:${id.microsoftTeamsUserId}`;
        if (id.cloud === "gcch") return `8:gcch:${id.microsoftTeamsUserId}`;
        return `8:orgid:${id.microsoftTeamsUserId}`;
      case "microsoftTeamsApp":
        if (id.rawId) return id.rawId;
        if (id.cloud === "dod") return `28:dod:${id.teamsAppId}`;
        if (id.cloud === "gcch") return `28:gcch:${id.teamsAppId}`;
        return `28:orgid:${id.teamsAppId}`;
      case "phoneNumber":
        return id.rawId || `4:${id.phoneNumber}`;
      case "teamsExtensionUser":
        if (id.rawId) return id.rawId;
        if (id.cloud === "dod") return `8:dod-acs:${id.resourceId}_${id.tenantId}_${id.userId}`;
        if (id.cloud === "gcch") return `8:gcch-acs:${id.resourceId}_${id.tenantId}_${id.userId}`;
        return `8:acs:${id.resourceId}_${id.tenantId}_${id.userId}`;
      default:
        return id.id;
    }
  }

  globalThis.logger$1 = {
    AzureLogger,
    createClientLogger,
    setLogLevel: (l) => { level = LEVELS.includes(l) ? l : "error"; },
    getLogLevel: () => level,
  };
  globalThis.communicationCommon = {
    getIdentifierKind,
    getIdentifierRawId,
    isCommunicationUserIdentifier,
    isPhoneNumberIdentifier,
    isMicrosoftTeamsUserIdentifier,
    isMicrosoftTeamsAppIdentifier,
    isTeamsExtensionUserIdentifier,
    isUnknownIdentifier,
  };
})();

// What Microsoft's real calling library does on a page under the room's content security policy, with every host off this machine
// unresolvable (real_library.py). It records what the library exports, which link forms it accepts or throws on, and how each
// accepted join ends when nothing can be reached.
(async () => {
  const out = { steps: [], violations: [] };
  window.__probe = out;
  document.addEventListener("securitypolicyviolation", (e) => {
    out.violations.push({ directive: e.violatedDirective, blocked: e.blockedURI, sample: (e.sample || "").slice(0, 80) });
  });
  const step = (name, value) => out.steps.push({ name, value });
  try {
    const sdk = window["azure-communication-calling"];
    step("exports", sdk ? Object.keys(sdk).sort() : null);
    step("features", sdk && sdk.Features ? Object.keys(sdk.Features).sort() : null);
    const client = new sdk.CallClient();
    const devices = await client.getDeviceManager();
    step("askDevicePermission", await devices.askDevicePermission({ audio: true, video: true }));
    const cams = await devices.getCameras();
    step("cameras", cams.length);
    const now = Math.floor(Date.now() / 1000);
    const b64 = (o) => btoa(JSON.stringify(o)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
    // a token shaped as the library reads one, naming no real resource
    const token = `${b64({ alg: "RS256", kid: "probe", typ: "JWT" })}.${b64({
      skypeid: "acs:00000000-0000-0000-0000-000000000000_00000000-0000-0000-0000-000000000001",
      scp: 1792, csi: String(now), exp: now + 3600, rgn: "emea", acsScope: "voip",
      resourceId: "00000000-0000-0000-0000-000000000000", iat: now,
    })}.cHJvYmU`;
    let asked = 0;
    const credential = { getToken: async () => { asked += 1; return { token, expiresOnTimestamp: (now + 3600) * 1000 }; }, dispose: () => {} };
    const agent = await client.createCallAgent(credential, { displayName: "Croom probe" });
    step("createCallAgent", { kind: agent.kind, tokenAsked: asked });
    const ctx = encodeURIComponent('{"Tid":"72f988bf-0000-0000-0000-000000000000","Oid":"11111111-2222-3333-4444-555555555555"}');
    const thread = "19%3ameeting_TWVldGluZ1Byb2Jl%40thread.v2";
    const locators = [
      ["meetup-join without context", { meetingLink: `https://teams.microsoft.com/l/meetup-join/${thread}/0` }],
      ["meetup-join with context", { meetingLink: `https://teams.microsoft.com/l/meetup-join/${thread}/0?context=${ctx}` }],
      ["meetup-join on teams.cloud.microsoft", { meetingLink: `https://teams.cloud.microsoft/l/meetup-join/${thread}/0?context=${ctx}` }],
      ["/meet/ with p", { meetingLink: "https://teams.microsoft.com/meet/123456789012?p=AbCdEf" }],
      ["/meet/ on teams.cloud.microsoft", { meetingLink: "https://teams.cloud.microsoft/meet/123456789012?p=AbCdEf" }],
      ["teams.live.com", { meetingLink: "https://teams.live.com/meet/9876543210987?p=AbCdEfGh" }],
      ["launcher", { meetingLink: `https://teams.microsoft.com/dl/launcher/launcher.html?url=%2F_%23%2Fl%2Fmeetup-join%2F${thread}%2F0` }],
      ["another host", { meetingLink: "https://example.org/l/meetup-join/x" }],
      ["meeting id and passcode", { meetingId: "123 456 789 012", passcode: "AbCdEf" }],
    ];
    for (const [name, locator] of locators) {
      let call;
      try {
        const options = { audioOptions: { muted: true } };
        if (name === "meetup-join with context" && cams.length) options.videoOptions = { localVideoStreams: [new sdk.LocalVideoStream(cams[0])] };
        call = agent.join(locator, options);
      } catch (e) {
        step(`join: ${name}`, { threw: true, message: String(e && e.message).slice(0, 300), code: e && e.code, subCode: e && e.subCode });
        continue;
      }
      const states = [call.state];
      call.on("stateChanged", () => states.push(call.state));
      await new Promise((ok) => {
        call.on("stateChanged", () => { if (call.state === "Disconnected") ok(); });
        setTimeout(ok, 40000);
      });
      if (call.state !== "Disconnected") { try { await call.hangUp(); } catch (e) { /* gone */ } }
      step(`join: ${name}`, { threw: false, states, callEndReason: call.callEndReason });
    }
    await agent.dispose();
  } catch (e) {
    step("error", { name: e && e.name, message: String(e && e.message).slice(0, 400) });
  }
  out.done = true;
})();

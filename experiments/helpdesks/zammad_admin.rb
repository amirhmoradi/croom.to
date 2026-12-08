# Run by up.sh inside the Zammad container (rails runner): the first administrator, as Zammad's setup wizard would make it, with the
# password up.sh made (in ZAMMAD_ADMIN_PASS, never printed), and the system marked as set up. Everything else (the rooms' account, its
# role, its token) is done by real_send.py through Zammad's API, as an administrator would.
UserInfo.current_user_id = 1
admin = User.find_by(login: 'admin@example.org') || User.new(login: 'admin@example.org')
admin.firstname = 'Admin'
admin.lastname = 'Helpdesk'
admin.email = 'admin@example.org'
admin.password = ENV.fetch('ZAMMAD_ADMIN_PASS')
admin.active = true
admin.roles = Role.where(name: %w[Admin Agent])
admin.save!
admin.group_names_access_map = { 'Users' => ['full'] }
Setting.set('system_init_done', true)
Setting.set('fqdn', '127.0.0.1:19183')
puts "Zammad #{Version.get}: administrator ready"

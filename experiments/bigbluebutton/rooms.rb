# Greenlight rooms for real_join.py, made in Greenlight's own models (rails runner): an owner account with a random password nobody
# needs, then one room a line of ROOMS (name, then Greenlight's meeting options), printed as "name friendly_id meeting_id".
require 'securerandom'

owner = User.find_by(email: 'owner@croom-experiment.test') || User.create!(
  name: 'Experiment owner', email: 'owner@croom-experiment.test', password: "Aa1!#{SecureRandom.hex(16)}",
  provider: 'greenlight', role: Role.find_by(name: 'Administrator', provider: 'greenlight'), verified: true, status: 'active'
)

ENV.fetch('ROOMS').split(';').each do |line|
  name, *options = line.split(',')
  room = Room.create!(user: owner, name: name)
  options.each do |option|
    key, value = option.split('=', 2)
    setting = RoomMeetingOption.find_or_initialize_by(room: room, meeting_option: MeetingOption.find_by!(name: key))
    setting.update!(value: value)
  end
  puts "#{name} #{room.friendly_id} #{room.meeting_id}"
end

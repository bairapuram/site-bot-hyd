const SITES = require('../sites.json');
const axios = require('axios');
const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_NUMBER_ID;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'mysecret123';

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (req.query['hub.verify_token'] === VERIFY_TOKEN) return res.send(req.query['hub.challenge']);
    return res.status(403).send('Forbidden');
  }
  const value = req.body.entry?.[0]?.changes?.[0]?.value;
  const msg = value?.messages?.[0];
  if (!msg || msg.type !== 'text') return res.send('ok');
  const from = msg.from;
  const text = msg.text.body.trim().toUpperCase().replace(/-/g, '_');

  let reply = '';
  if (text === 'HI' || text === 'HELLO' || text === 'HELP') {
    reply = `Hi! Send Site ID to get location.\nExample: HYD_123\n\nSend HYD to see all codes.`;
  } else if (text === 'HYD' || text === 'LIST') {
    reply = `We have 99 Hyderabad sites. Send full ID like HYD_123 for location.\nTry: HYD_123, HYD_148, HYD_155`;
  } else if (SITES[text]) {
    const s = SITES[text];
    reply = s.link ? `📍 *${s.name} (${text})*\n\nLocation: ${s.link}\n\nSend another Site ID.` : `📍 *${s.name} (${text})*\n\nLocation not added yet in sheet. Please call office.\n\nSend another Site ID.`;
  } else {
    reply = `Site ID *${text}* not found.\nExample: HYD_123\nSend HYD to see help.`;
  }
  await axios.post(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`, {
    messaging_product: 'whatsapp', to: from, text: { body: reply }
  }, { headers: { Authorization: `Bearer ${TOKEN}` } });
  res.send('ok');
};

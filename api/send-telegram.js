// هذا الكود يعمل على الخادم، وليس على متصفح المستخدم
// لذلك، البيانات الحساسة آمنة هنا
export default async function handler(req, res) {
    // التأكد من أن الطلب هو POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { message } = req.body;

    // قراءة البيانات الحساسة من متغيرات البيئة (Environment Variables)
    // هذه هي الطريقة الآمنة لتخزين الأسرار على الخادم
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
        return res.status(500).json({ error: 'Server configuration error.' });
    }

    try {
        const telegramResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: message,
                parse_mode: 'Markdown',
            }),
        });

        const result = await telegramResponse.json();

        if (result.ok) {
            res.status(200).json({ success: true });
        } else {
            res.status(500).json({ success: false, error: result.description });
        }
    } catch (error) {
        console.error('Error sending to Telegram:', error);
        res.status(500).json({ success: false, error: 'Failed to send message.' });
    }
}
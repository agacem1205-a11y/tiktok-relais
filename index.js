import { WebcastPushConnection } from 'tiktok-live-connector';

const TIKTOK_USERNAME = 'ace.has1'; // Sans le @
const SUPABASE_FUNCTION_URL = 'https://xuqecajoabputjxorovu.supabase.co/functions/v1/tiktok-order';

function lancerSurveillance() {
  const tiktokLive = new WebcastPushConnection(TIKTOK_USERNAME);

  tiktokLive
    .connect()
    .then((state) => {
      console.log(`🔴 LIVE DÉTECTÉ pour @${TIKTOK_USERNAME} (Room: ${state.roomId})`);
    })
    .catch(() => {
      console.log(`⏳ @${TIKTOK_USERNAME} hors ligne. Nouvel essai dans 20s...`);
      setTimeout(lancerSurveillance, 20000);
    });

  tiktokLive.on('chat', async (data) => {
    try {
      const res = await fetch(SUPABASE_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-webhook-secret': 'LIVEORDER_SECRET_2026',
        },
        body: JSON.stringify({
          comment: data.comment,
          uniqueId: data.uniqueId,
          nickname: data.nickname,
        }),
      });
      const resultat = await res.json();
      if (resultat.success) {
        console.log(`✅ Commande enregistrée : ${resultat.client} -> Réf ${resultat.reference}`);
      }
    } catch (err) {
      console.error('Erreur envoi Supabase :', err.message);
    }
  });

  tiktokLive.on('streamEnd', () => {
    console.log('⏹️ Fin du live. Retour en veille...');
    setTimeout(lancerSurveillance, 20000);
  });
}

lancerSurveillance();

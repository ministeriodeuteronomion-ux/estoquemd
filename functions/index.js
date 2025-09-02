const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

// Carrega as variáveis de ambiente específicas para as functions
require('dotenv').config({ path: '.env.functions' });

const {
  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
} = process.env;

// =============================
// PONTOS DE ADAPTAÇÃO (AJUSTADOS)
// =============================
const ITEMS_COLLECTION = "items";
const USERS_COLLECTION = "users";

const FIELD_NAME = "name";
const FIELD_QUANTITY = "quantity";
const FIELD_MIN_QTY = "minimumQuantity";
const FIELD_SKU_OR_ID = "__id"; // Usaremos o ID do documento

const FIELD_EMAIL = "email";
const FIELD_ROLE = "role";
const FIELD_STATUS = "status";


// =============================
// SMTP (Configuração do seu provedor de e-mail)
// =============================
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT || 465),
  secure: true, // true para 465, false para outras portas
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

async function sendMail({ to, bcc, subject, html }) {
  const info = await transporter.sendMail({
    from: `"Estoque -MD-" <${SMTP_USER}>`,
    to, bcc, subject, html,
  });
  console.log("Email sent:", info.messageId);
}

async function getAdminEmails() {
  const db = admin.firestore();
  const q = db.collection(USERS_COLLECTION).where(FIELD_ROLE, "in", ["Admin", "Super Admin"]);
  const snap = await q.get();

  const emails = new Set();
  snap.forEach(doc => {
    const d = doc.data() || {};
    const e = (d[FIELD_EMAIL] || "").trim();
    const active = d[FIELD_STATUS] === 'Active';
    if (e && active) emails.add(e.toLowerCase());
  });

  return Array.from(emails);
}

function buildLowStockHtml(rows, generatedAt) {
  if (!rows.length) {
    return `
      <h2>Relatório Diário de Estoque Baixo</h2>
      <p>Nenhum item foi encontrado abaixo do estoque mínimo em ${generatedAt}.</p>
    `;
  }

  const tableRows = rows.map(r => `
    <tr>
      <td style="border: 1px solid #ddd; padding: 8px;">${r[FIELD_NAME] || "-"}</td>
      <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${r[FIELD_QUANTITY] ?? "-"}</td>
      <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${r[FIELD_MIN_QTY] ?? "-"}</td>
      <td style="border: 1px solid #ddd; padding: 8px;">${r[FIELD_SKU_OR_ID] || "-"}</td>
    </tr>
  `).join("");

  return `
    <h2>Relatório Diário de Estoque Baixo</h2>
    <p>Gerado em ${generatedAt}. Os seguintes itens estão com o estoque abaixo do mínimo definido:</p>
    <table style="width: 100%; border-collapse: collapse; font-family: sans-serif;">
      <thead style="background-color: #f2f2f2;">
        <tr>
          <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Item</th>
          <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Qtd. Atual</th>
          <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Qtd. Mínima</th>
          <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">ID</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>
    <p>Por favor, verifique o sistema para mais detalhes e reposição.</p>
  `;
}

async function generateAndSendReport() {
    const db = admin.firestore();

    const snap = await db.collection(ITEMS_COLLECTION).get();
    const items = [];
    snap.forEach(doc => items.push({ __id: doc.id, ...doc.data() }));

    const lowStockItems = items.filter(p => {
      const quantity = Number(p[FIELD_QUANTITY] ?? -Infinity);
      const minQuantity = Number(p[FIELD_MIN_QTY] ?? Infinity);
      return Number.isFinite(quantity) && Number.isFinite(minQuantity) && minQuantity > 0 && quantity < minQuantity;
    });

    const adminEmails = await getAdminEmails();
    if (!adminEmails.length) {
      console.warn("Nenhum administrador ativo encontrado para notificar.");
      return;
    }

    const generatedAt = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
    const html = buildLowStockHtml(lowStockItems, generatedAt);
    const subject = lowStockItems.length
      ? `📦 Relatório Diário: ${lowStockItems.length} Item(ns) com Estoque Baixo`
      : `📦 Relatório Diário: Nenhum Item com Estoque Baixo`;

    await sendMail({
      to: adminEmails.join(","),
      subject,
      html,
    });
}


// =============================
// 1) CRON diário 08:00 BRT
// =============================
exports.dailyLowStockReport = functions.region('southamerica-east1').pubsub
  .schedule("0 8 * * *")
  .timeZone("America/Sao_Paulo")
  .onRun(generateAndSendReport);

// =============================
// 2) Novo usuário → notifica admins
// =============================
exports.onUserCreate = functions.region('southamerica-east1').firestore
  .document(`${USERS_COLLECTION}/{uid}`)
  .onCreate(async (snap, context) => {
    const data = snap.data() || {};
    const adminEmails = await getAdminEmails();
    if (!adminEmails.length) return null;

    const subject = `👤 Novo Usuário Aguardando Aprovação: ${data.name || context.params.uid}`;
    const html = `
      <h2>Novo Usuário Cadastrado</h2>
      <p>Um novo usuário se cadastrou no sistema e está aguardando sua aprovação.</p>
      <ul>
        <li><strong>Nome:</strong> ${data.name || "-"}</li>
        <li><strong>Email:</strong> ${data[FIELD_EMAIL] || "-"}</li>
        <li><strong>Telefone:</strong> ${data.phone || "-"}</li>
        <li><strong>Função:</strong> ${data[FIELD_ROLE] || "-"}</li>
        <li><strong>UID:</strong> ${context.params.uid}</li>
      </ul>
      <p>Por favor, acesse o painel de administração para revisar e aprovar o cadastro.</p>
    `;

    await sendMail({ to: adminEmails.join(","), subject, html });
    return null;
  });

// =============================
// 3) Endpoint de teste (executa o relatório agora)
// =============================
exports.runLowStockNow = functions.region('southamerica-east1').https.onRequest(async (req, res) => {
  console.log("Executando relatório de estoque baixo manualmente...");
  try {
    await generateAndSendReport();
    res.status(200).send("OK: Relatório diário de estoque baixo executado e enviado.");
  } catch (e) {
    console.error("Erro ao executar relatório manualmente:", e);
    res.status(500).send("Erro ao executar o relatório. Verifique os logs.");
  }
});

const config = {
  appName: "Chatbot",
  description: "Chatbot — intenções, conversas, mensagens e base de conhecimento.",
  tagline: "Atendimento automático",
  resource: {
    route: "/intencoes",
    listPath: "/api/intencoes",
    label: "Intenções",
    subtitle: "Intenções de conversa",
    fields: [
      { name: "intent", label: "Intenção", required: true },
      { name: "description", label: "Descrição" },
      {
        name: "examples",
        label: "Exemplos (separados por vírgula)",
        type: "list",
        placeholder: "oi, olá, bom dia"
      }
    ],
    columns: [
      { key: "intent", label: "Intenção" },
      { key: "description", label: "Descrição" },
      { key: "examples", label: "Exemplos" }
    ]
  },
  dashboardCards: [
    { label: "Módulos", value: "5", hint: "Intenções, conversas, mensagens, conhecimento e estoque" },
    { label: "Diferencial", value: "Koa", hint: "API REST com autenticação JWT" }
  ]
};
export default config;

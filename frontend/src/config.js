const config = {
  appName: "Chatbot",
  description: "Chatbot — intenções, respostas e cálculo de precisão.",
  tagline: "Atendimento automático",
  resource: {
    route: "/intencoes",
    listPath: "/api/intencoes",
    label: "Intenções",
    subtitle: "Intenções de conversa",
    fields: [
      { name: "nome", label: "Nome", required: true },
      { name: "padrao", label: "Padrão", required: true },
      { name: "resposta", label: "Resposta", required: true },
      { name: "precisao", label: "Precisão", type: "number" }
    ],
    columns: [
      { key: "nome", label: "Nome" },
      { key: "padrao", label: "Padrão" },
      { key: "resposta", label: "Resposta" },
      { key: "precisao", label: "Precisão" }
    ],
    cards: [
      { label: "Módulos", value: "3", hint: "Intenções, respostas, treinamento" },
      { label: "Diferencial", value: "Precisão", hint: "cálculo de precisão de resposta" }
    ]
  }
};
export default config;
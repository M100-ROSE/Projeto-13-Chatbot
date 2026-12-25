const config = {
  "appName": "Chatbot",
  "description": "Chatbot de Atendimento — atendimento automatizado e integração com APIs.",
  "tagline": "Atendimento automatizado",
  "resource": {
    "route": "/conhecimento",
    "listPath": "/api/knowledge",
    "canDelete": false,
    "label": "Conhecimento",
    "subtitle": "Base de conhecimento do chatbot",
    "fields": [
      {
        "name": "question",
        "label": "Pergunta"
      },
      {
        "name": "answer",
        "label": "Resposta"
      },
      {
        "name": "category",
        "label": "Categoria"
      }
    ],
    "columns": [
      {
        "key": "question",
        "label": "Pergunta"
      },
      {
        "key": "answer",
        "label": "Resposta"
      },
      {
        "key": "category",
        "label": "Categoria"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Conversas, mensagens, intents, conhecimento"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;

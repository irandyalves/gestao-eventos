# SIGEC - Sistema Integrado de Gestão de Eventos, Logística e Cerimonial

Sistema de alta performance para coordenação de eventos externos, solenidades e recepção de autoridades civis e militares.

---

## 🚀 Funcionalidades Construídas e Ativas

1. **Radar de Voos VIP em Tempo Real**:
   - Acompanhamento de status de voo (No Ar, Atrasado, Pousou).
   - Cálculo de ETA e alerta para motoristas e anfitriões de solo.
2. **Traçador Tático de Comboios & Google Maps**:
   - Desenho de rotas principais e de escape ("na unha").
   - Posicionamento de batedores da PM, viaturas e hospitais de apoio.
   - Geração e impressão de Ficha de Comboio em alta resolução para os motoristas.
3. **Ordem do Dia / Minuteria Operacional**:
   - Linha do tempo minuto a minuto com filtros por setor (Segurança, Cerimonial, Audiovisual, Logística).
4. **Pedagógico & Integração Google Drive / Canva**:
   - Gestão de palestras, minicurrículos e apresentações vinculadas ao Google Drive, Canva, Gamma e PPT.
5. **Dossiê Militar & Hotéis**:
   - Telefones, postos e comando das Forças (Marinha, Exército, FAB, PM, Bombeiros) com link direto para WhatsApp.
6. **Checklist de Almoxarifado**:
   - Conferência dupla de equipamentos próprios e alugados (saída no embarque e retorno pós-evento).
7. **Modo 3G / Offline-First**:
   - PWA configurado com Service Worker e persistência local no celular.

---

## 💻 Como Rodar o Sistema Localmente

No terminal, dentro da pasta do projeto (`f:\_SISTEMAS\GESTOR EVENTOS`):

```bash
# Iniciar o servidor de desenvolvimento
npm run dev
```

Abra o navegador no endereço exibido (geralmente `http://localhost:5173`).

---

## ☁️ Como Conectar ao seu GitHub (Backup Privado)

1. Crie um repositório vazio no seu GitHub (ex: `sigec-eventos-escola`).
2. No terminal desta pasta, rode os seguintes comandos:

```bash
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git branch -M main
git push -u origin main
```

---

## 🌐 Como Publicar no Firebase Hosting

Quando quiser colocar o sistema no ar para a equipe acessar:

```bash
# 1. Gerar a versão de produção
npm run build

# 2. Publicar no Firebase Hosting
npx firebase deploy --only hosting
```

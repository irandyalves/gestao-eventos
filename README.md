# SIGEC - Sistema Integrado de Gestão de Eventos, Logística e Cerimonial

Sistema de alta performance para coordenação de eventos externos, solenidades, recepção de autoridades civis e militares e **Cerimonial em Tempo Real**.

---

## 🔐 Controle de Acesso por Conta Google (Gerenciado por Administrador)

O SIGEC conta com proteção de acesso vinculada a contas Google:

1. **Autenticação com Google (OAuth 2.0)**:
   - Todo usuário deve realizar login com sua Conta Google.
2. **Whitelist de E-mails Autorizados**:
   - Apenas os e-mails previamente cadastrados e ativados pelo **Administrador** têm permissão de acesso aos módulos do sistema.
   - Caso um e-mail não autorizado tente entrar, o sistema bloqueia o acesso e exibe a mensagem para solicitar liberação à coordenação.
3. **Mecanismo de Bootstrap (Primeiro Administrador)**:
   - Na primeira execução em ambiente novo (com lista vazia), a primeira conta Google conectada é automaticamente alçada a **Administrador Master**.
4. **Painel do Administrador (Botão 'Acessos & Usuários')**:
   - O Administrador pode cadastrar novos e-mails Google, atribuir nomes, funções e definir perfis:
     - `Administrador`: Acesso total e gerenciamento de usuários.
     - `Operador Geral`: Acesso a todos os módulos operacionais (Cerimonial, Radar VIP, Comboio, Minuteria, etc.).
     - `Modo Púlpito`: Acesso exclusivo à visão limpa do púlpito/teleprompter para o mestre de cerimônias.
   - Ativação/desativação e exclusão de acessos em 1 clique com sincronização instantânea.

---

## 🎙️ MÓDULO: Cerimonial Online & Púlpito em Tempo Real

Desenvolvido para coordenar **4 Tablets de Apoio** e **1 Tablet de Púlpito** com latência inferior a 1 segundo (< 50ms local / WebSocket realtime).

### 1. Interface dos 4 Assistentes (Recepção / Credenciamento / Apoio)
- **Identificação Ágil do Operador**: Talita (Recepção), Marcos (Foyer), Lucas (Credenciamento), Paula (Apoio Palco).
- **Entrada Rápida com Tratamentos Oficiais**: Botões de 1 toque (`+Prof. Dr.`, `+Dra.`, `+Dr.`, `+Deputado`, `+Senador`, `+Ministro`, `+Reitor`, etc.).
- **Posições Protocolares**:
  - `Mesa Diretiva de Honra` (Subida ao Dispositivo de Honra).
  - `Extensão de Mesa` (Dispositivo lateral).
  - `Plateia Nobre` (Citação nominal protocolar).
- **Status de Chegada em 1 Toque**: `A caminho` | `No foyer` | `Sentado à mesa / No local`.
- **Precedência e Ordem de Chamada**: Botões ergonômicos para subir ou descer a ordem imediatamente.
- **Auditoria Automática**: Registro transparente de autor e horário (`Inserido por Talita às 08:58`, `Atualizado por Marcos às 09:02`).
- **Controle da Sala**: Alteração do status de sala (`Portas Fechadas | Início Autorizado`) e Roteiro de Falas do cerimonialista.

### 2. Interface do Púlpito (Mestre de Cerimônias / Modo Palco)
- **Acesso Direto Dedicado**: Acesse via URL `http://seu-dominio/?view=pulpito` para entrar direto no modo púlpito limpo sem menus.
- **Tipografia Ampla Configurável**: Seletor instantâneo de tamanho: `20pt`, `24pt`, `28pt` (Padrão Púlpito) e `32pt+` (Teleprompter).
- **Modos de Iluminação**:
  - `Modo Escuro / OLED Palco`: Preto absoluto, não projeta claridade indesejada no rosto do cerimonialista nem na plateia.
  - `Modo Alto Brilho / Dia`: Para ambientes abertos ou púlpitos com forte iluminação solar.
- **Trava de Rolagem / Toque Acidental**: Botão de trava que protege o orador contra rolagem descontrolada ao encostar a mão ou terno na tela.
- **Destaque Dinâmico de Alterações**: Sempre que um assistente insere ou move uma autoridade, o card pisca suavemente em amarelo/azul durante 5 segundos com aviso discreto `[ALTERAÇÃO RECENTE]`.
- **Botão Lateral Ergonômico `[ Lido / Anunciado ]`**: Risco digital e opacidade reduzida com feedback claro para o orador não se perder.

---

## 📱 Requisitos Operacionais & Modo Kiosk para os 5 Tablets

1. **Rede Wi-Fi Dedicada**: Crie um SSID 5 GHz oculto exclusivo para os 5 tablets (ex: `CERIMONIAL_5G`), mantendo-o isolado do público.
2. **Backup 4G/5G**: Habilite dados móveis nos tablets como failover automático.
3. **Modo Kiosk (Trava de App)**:
   - **No iPad (iPadOS)**: Acesse *Ajustes > Acessibilidade > Acesso Guiado* e ative. No navegador/PWA do SIGEC, pressione 3 vezes o botão superior/início.
   - **No Android**: Acesse *Configurações > Segurança > Fixação de apps (Screen Pinning)*. Abra a tela de apps recentes e toque no ícone do app > *Fixar*.

---

## 🚀 Funcionalidades Completas do SIGEC

1. **Controle de Acessos & Login Google**: Autenticação com Google e whitelist administrada.
2. **Cerimonial & Púlpito Online**: Sincronização em tempo real entre recepção e púlpito com teleprompter e auditoria.
3. **Radar de Voos VIP em Tempo Real**: Acompanhamento de status (No Ar, Atrasado, Pousou) com cálculo de ETA para motoristas.
4. **Traçador Tático de Comboios & Google Maps**: Rotas principais e de escape, batedores PM, viaturas e hospitais com ficha de comboio impressa.
5. **Ordem do Dia / Minuteria Operacional**: Cronograma minuto a minuto por setor (Segurança, Cerimonial, Audiovisual, Logística).
6. **Pedagógico & Palestrantes**: Mídias vinculadas ao Google Drive, Canva, Gamma e PPT com modo offline.
7. **Dossiê Militar & Hotéis**: Contatos e postos das Forças Armadas e de Segurança com atalho WhatsApp.
8. **Checklist Almoxarifado**: Conferência de equipamentos alugados e próprios.
9. **PWA Offline-First**: Instalável na tela de início dos tablets.

---

## 💻 Como Rodar o Sistema Localmente

No terminal, dentro da pasta do projeto (`d:\_SISTEMAS\GESTAO EVENTOS`):

```bash
# Iniciar o servidor de desenvolvimento
npm run dev

# Ou para abrir para outros dispositivos na mesma rede Wi-Fi:
npm run dev -- --host
```

Abra o navegador no endereço exibido (geralmente `http://localhost:5173`).

- Para abrir a visão dos assistentes: aba **Cerimonial & Púlpito**
- Para abrir o tablet do púlpito direto: `http://localhost:5173/?view=pulpito`

---

## 📦 Como Enviar para o GitHub

```bash
git add .
git commit -m "feat: login conta google, controle de acessos pelo admin e sincronizacao cerimonial"
git push origin main
```

---

## 🔥 Como Implantar no Firebase (Hosting & Firestore)

### 1. Fazer login no Firebase CLI
```bash
npx firebase login
```

### 2. Configurar o projeto no Firebase (se ainda não configurado)
```bash
npx firebase use --add
```
*(Selecione o seu projeto criado no console do Firebase)*

### 3. Gerar a versão de produção e fazer o deploy
```bash
# Gerar os arquivos otimizados
npm run build

# Publicar Hosting e Regras do Firestore
npx firebase deploy
```

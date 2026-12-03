# LPs — Lima Ferreira Advogados

Repositório das landing pages do escritório. Cada LP é uma pasta independente
(HTML/CSS/JS puro, sem build) e pode ser publicada em qualquer hospedagem estática.

```
brand/               logos e favicons do escritório (compartilhados por todas as LPs)
guia-inventario/     LP de captura: PDF "Inventário na prática" em troca de nome + WhatsApp
  index.html         página
  style.css          visual (cores e fontes nas variáveis do topo)
  script.js          validação, máscara do WhatsApp, envio e liberação do PDF
  config.js          ÚNICO arquivo a editar para colocar no ar
  assets/            guia-inventario.pdf (entregue na LP) e capa-guia.jpg (vista na LP)
guia-pdf/            código-fonte do PDF (21 páginas, formato celular) — veja abaixo
apps-script/
  Code.gs            código do Google Apps Script que grava os leads na planilha
empacotar.sh         gera o .zip da LP pronto para subir na hospedagem (dist/, não versionado)
```

Fontes: **Raleway** (títulos) e **Inter** (texto), ambas sem serifa, na LP e no PDF.

## Como a LP funciona

1. A pessoa preenche **nome** e **WhatsApp** e aceita o contato.
2. A página envia os dados ao Google Apps Script, que grava uma linha na planilha.
3. Só depois do envio aparece o botão **Baixar o guia (PDF)** (e, se configurado, um botão para falar no WhatsApp do escritório).

Colunas gravadas: Data/Hora · Nome · WhatsApp · Abrir conversa (link `wa.me`) · Página · utm_source · utm_medium · utm_campaign · utm_content.
Os `utm_*` vêm da URL do anúncio (ex.: `.../guia-inventario/?utm_source=meta&utm_campaign=inventario`).

## Colocar no ar

### 1. Conectar a planilha (Google Apps Script)

1. Abra a planilha de leads → **Extensões → Apps Script**.
2. Apague o código que vier de exemplo, cole todo o conteúdo de `apps-script/Code.gs` e salve.
3. **Implantar → Nova implantação → ⚙ → App da Web**
   - *Executar como:* **Eu**
   - *Quem pode acessar:* **Qualquer pessoa**
4. Clique em **Implantar**, autorize o acesso à planilha quando o Google pedir e copie a **URL do app da Web** (termina em `/exec`).
5. Teste: abra essa URL numa **janela anônima**. Deve aparecer `{"ok":true,"service":"leads-lima-ferreira"}`.
   Se aparecer uma tela de login do Google, o acesso não está como "Qualquer pessoa" — o formulário **não** vai gravar os leads.

> Se alterar o `Code.gs` depois, é preciso **Implantar → Gerenciar implantações → ✏ → Versão: Nova versão**; salvar o código não basta.
>
> Os campos "Executar como: Eu" e "Quem pode acessar: Qualquer pessoa" são obrigatórios. Qualquer outra combinação redireciona para o login do Google e os leads não são gravados.

### 2. Configurar a LP

Edite `guia-inventario/config.js`:

- `APPS_SCRIPT_URL`: cole a URL `/exec` do passo anterior.
- `WHATSAPP_NUMBER`: número do escritório com DDI+DDD, só dígitos (ex.: `5511999998888`). Vazio = o botão de WhatsApp some.
- `PDF_PATH` / `PDF_FILENAME`: já apontam para `assets/guia-inventario.pdf`.

### 3. Publicar

1. O PDF já está em `guia-inventario/assets/guia-inventario.pdf` (para alterá-lo, veja "Guia em PDF" abaixo).
2. Gere o pacote e publique (Hostinger logo abaixo; qualquer hospedagem estática serve).
3. Faça **um cadastro de teste** na página publicada e confira se a linha apareceu na planilha.

#### Hostinger (hospedagem compartilhada / Cloud)

```bash
./empacotar.sh            # gera dist/guia-inventario.zip
```

O zip é **autossuficiente** (logos de `brand/` já vão dentro e os caminhos são ajustados), então pode ir para a raiz do domínio, uma subpasta ou um subdomínio.

1. hPanel → **Sites** → seu site → **Gerenciador de Arquivos**.
2. Abra `public_html` (ou a pasta do subdomínio, se for usar um, ex.: `inventario.seudominio.com.br`). Para usar uma subpasta, crie-a aqui, ex.: `inventario`, e entre nela.
3. **Upload** do `guia-inventario.zip` → clique com o botão direito → **Extract** (extrair "aqui"). O `index.html` deve ficar **direto** na pasta, não dentro de outra pasta.
4. Apague o `.zip` depois de extrair.
5. Em hPanel → **Segurança → SSL**, confirme o SSL ativo e ligue **Forçar HTTPS**.
6. Abra `https://seudominio.com.br/inventario/` no celular e faça o cadastro de teste.

Observações:
- Planos do tipo *Website Builder* da Hostinger não têm Gerenciador de Arquivos; use a opção de hospedagem com hPanel (ou o FTP de `Arquivos → Contas FTP`).
- Se o domínio já roda **WordPress** na raiz, prefira uma **subpasta** ou **subdomínio**: assim nada do site atual é sobrescrito.
- Se a página abrir antiga depois de atualizar, limpe o cache (hPanel → Avançado → Cache Manager, e o cache do navegador).
- **Publicar pelo Git (hPanel → Avançado → Git):** a Hostinger copia o repositório inteiro para a pasta do subdomínio, então a LP abre em `sub.seudominio.com.br/guia-inventario/`. O `.htaccess` da raiz redireciona o endereço principal (mantendo os `utm_*`) e bloqueia `README.md`, `apps-script/`, `guia-pdf/` e `empacotar.sh`. Com a implantação automática ligada, **tudo o que for enviado ao branch conectado vai ao ar** — conecte um branch estável. O `.htaccess` não vai dentro do zip do `empacotar.sh` (que já tem a LP na raiz).
- Alternativas sem servidor próprio: Netlify, Cloudflare Pages, Vercel ou GitHub Pages, publicando a **raiz do repositório** (as LPs leem os logos de `../brand/`).

### Testar localmente

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000/guia-inventario/`. Com `APPS_SCRIPT_URL` vazia, o envio é **simulado** (só em localhost) para você ver o fluxo completo. Em produção, URL vazia mostra erro ao visitante — de propósito, para nunca perder lead em silêncio.

## Guia em PDF (`guia-pdf/`)

O PDF "Inventário na prática" é gerado a partir do texto em `guia-pdf/content.js` e do visual em `guia-pdf/guia.css`
(páginas de 390 × 844 px, tamanho de tela de celular; fontes e logos ficam embutidos).

```bash
cd guia-pdf
npm install
npx playwright install chromium   # só na primeira vez
npm run build
```

O comando regenera `guia-inventario/assets/guia-inventario.pdf` e `capa-guia.jpg`.
Ele **mede cada página** e se recusa a gerar o PDF se algum texto ultrapassar a área útil, então erro de diagramação não chega ao arquivo final.

- Para mudar um texto, edite `content.js` e rode `npm run build`.
- As páginas marcadas com `novo: true` (visão geral, erros comuns e glossário) foram acrescentadas à diagramação; os demais textos vêm do documento original.
- O número do WhatsApp dos botões do PDF está em `content.js` (`WHATSAPP_NUMBER`); o da LP está em `guia-inventario/config.js`.
- Se mudar a quantidade de páginas, atualize "21 páginas" em `guia-inventario/index.html`.

## Atenção: privacidade (LGPD)

- A planilha guarda dados pessoais. Ela **não deve** ficar como "qualquer pessoa com o link pode editar". No Google Drive: **Compartilhar → Acesso geral → Restrito**, e adicione só quem do escritório precisa ver. O Apps Script continua gravando normalmente, porque roda como dono da planilha.
- O PDF fica numa URL pública: quem souber o endereço baixa sem preencher o formulário. É o padrão de uma isca digital simples; se precisar de controle rígido, o caminho é servir o arquivo por link temporário.
- Recomenda-se publicar uma **Política de Privacidade** e linká-la no formulário.
- Publicidade de advogados é regulada pela OAB (Provimento 205/2021): mantenha o tom informativo, sem promessa de resultado. O rodapé já traz o aviso de caráter informativo e a identificação da responsável (Luana Lima, OAB/DF 28.708); para trocar ou acrescentar advogados, edite `.site-footer__oab` no `index.html`.

## Medição de anúncios

Cole o Meta Pixel e/ou a tag do Google no `<head>` de `index.html` (há um comentário marcando o lugar).
Ao concluir o cadastro, `script.js` já dispara o evento de Lead (`fbq('track','Lead')`, `gtag('event','generate_lead')` e `dataLayer`), sem enviar dados pessoais.

## Criar outra LP

Copie a pasta `guia-inventario/` com outro nome, ajuste textos, `LP_ID` e `PDF_PATH` no `config.js` (os logos já vêm de `../brand/`). O mesmo `Code.gs`/planilha serve para todas: a coluna **Página** mostra de qual LP veio cada lead.

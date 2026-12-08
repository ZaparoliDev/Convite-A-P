# Convite final: Alvaro & Priscila

Esta é a versão **final** do convite: uma cópia da **Estrelas v1.8** (`../estrelas/v1.8/`), separada em 08/12/2026.
Daqui em diante, este é o convite oficial. As pastas `estrelas/` e `folhagem/` ficam só como histórico.

## Dados
- **Data:** sábado, 13/02/2027, às 15h.
- **Local:** Chácara Sítio do Paiolzinho, Av. Helmut Hermes Hans Louis Baxmann, 1199, Ferraz de Vasconcelos – SP, CEP 08509-000.
- **Confirmação de presença:** até 05/02/2027.
- **Tema:** claro por padrão, com o botão de sol/lua para o escuro. A entrada só aparece na 1ª visita (`?entrada=1` mostra de novo).

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O convite |
| `painel.html` | Painel dos noivos (com senha): convites, links, confirmações, lembretes, mural de recados e planilha |
| `presentes.html` | Lista de presentes dos convidados: itens para a casa (reserva) e cotas da lua de mel (Pix) |
| `admin-presentes.html` | Painel dos presentes (a mesma senha): itens, cotas, quem presenteou, Pix conferidos, configuração do Pix |
| `pix.js`, `presentes-comum.js` | Gerador do Pix copia e cola e partes comuns das duas páginas de presentes |
| `presentes-demo.js` | Só para o modo demonstração dos presentes (não é usado no site de verdade) |
| `api/presentes.js`, `reservar.js`, `contribuir.js`, `gerenciar-presentes.js`, `imagem.js` | Funções da lista de presentes (vieram da BASE 2) |
| `api/fotos.js` | Busca fotos dos presentes no Google Imagens (só no painel, com senha) |
| `vercel.json` | Proteções do site: não aparece no Google, painéis não abrem dentro de outros sites |
| `.vercelignore` | Arquivos de trabalho que não sobem para o ar (este LEIA-ME e `previa.html`) |
| `api/convite.js` | Público. Diz ao convite de quem é o link e qual foi a resposta anterior |
| `api/confirmar.js` | Público. Grava a resposta do convidado |
| `api/painel.js` | Só com senha. Cria, edita e exclui convites e respostas e lista tudo |
| `lib/` | Conexão com o banco (`db.js`), senha (`auth.js`), regras do convite (`convites.js`, onde fica o prazo `PRAZO`) e dos presentes (`presentes.js`) |
| `logo-ap.png` | O logo A&P usado na lista de presença em Excel |
| `musica.mp3` | A música (comprimida para 1,9 MB; só baixa quando o convidado toca na estrela) |
| `previa.html` e `previa.png` | A imagem que aparece ao compartilhar no WhatsApp |

## Como funciona a confirmação
1. No **painel**, vocês criam um convite para cada pessoa ou família, dizendo **até quantas pessoas** ele vale.
   - **O nome é opcional.** Sem ele, o convite chega sem personalização, e no painel aparece o nome de quem respondeu.
   - **O WhatsApp é opcional e não aparece no convite.** Ele só serve para o botão "Enviar no WhatsApp" abrir direto a conversa com aquela pessoa. Sem o número, o WhatsApp abre e vocês escolhem o contato.
   - Para cadastrar muita gente de uma vez, use **Colar lista**, com uma linha por convite: `Família Silva; 4; 11999998888`.
2. Cada convite ganha um **link próprio**, como `https://convite-casamento-alvaro-e-priscila.vercel.app/?c=K7M2QX9A`.
   - **Copiar link** copia o link.
   - **Enviar no WhatsApp** abre o WhatsApp com uma mensagem pronta.
3. O convidado abre o link e o convite já aparece com o nome dele.
   - Em **Confirmar presença**, ele escolhe se vai, quantas pessoas vão (até o limite do convite) e escreve o nome de cada uma, além de um recado opcional.
   - Até 05/02/2027, ele pode abrir de novo e mudar a resposta.
4. O link **sem código** não aceita confirmação. Ele pede ao convidado que use o link pessoal.
5. No painel, cada convite mostra **Aguardando**, **Vão 3 de 4** ou **Não vão**.
   - Os recados vão para a aba **Mural de recados**, que tem um botão para imprimir.
   - O botão **Lista de presença** baixa um Excel no mesmo modelo da BASE 2, com o logo A&P:
     - aba "Lista de presença": quem confirmou e, logo abaixo, quem vem junto, agrupados por família, com a coluna ☐ para marcar na entrada; pronta para imprimir em A4;
     - aba "Todos os convites": situação, nomes, recados, data da resposta e o link de cada convite.
6. Se alguém responder por outro meio, use **Editar → Resposta** para registrar.
7. **Lembretes:** em quem ainda está **Aguardando**, aparece o botão **Lembrar**. Ele abre o WhatsApp com uma mensagem de lembrete, com o prazo e o link, e o cartão passa a mostrar "Lembrete enviado em…".
   - No filtro **Aguardando**, a faixa do topo mostra quantos faltam e quantos dias restam até o prazo. O botão **Lembrar Fulano (1 de N)** vai passando de um em um por quem ainda não recebeu lembrete.

## Lista de presentes
- O botão **Lista de presentes** do convite abre `presentes.html`, levando junto o link pessoal do convidado.
  - **Para a casa:** o convidado reserva um item com o nome dele. Dois convidados não conseguem pegar o mesmo item, e ele pode desistir pelo mesmo celular.
  - **Lua de mel e cotas:** o convidado escolhe um valor e recebe o **Pix copia e cola e o QR code** já com o valor. Cada Pix leva um código `AP…`, para vocês conferirem no extrato.
- No painel, o botão **Presentes** (ou `admin-presentes.html`) usa a mesma senha. Lá vocês:
  - cadastram, editam e excluem itens e cotas, com foto;
  - veem quem escolheu cada presente;
  - marcam os Pix como **conferidos**;
  - baixam a **lista de agradecimentos** em Excel.
- **Antes de divulgar**, abra a aba **Pix e WhatsApp** do painel de presentes.
  1. **Envie a imagem do seu QR code Pix** (no app do banco: Pix → Receber / Meu QR code; tire um print) ou cole o seu "Pix copia e cola". O site lê a **chave**, o **nome** e a **cidade** e preenche tudo sozinho.
     - Use o QR **fixo** da sua chave. QR de cobrança única (dinâmico) não traz a chave, e o site avisa.
  2. Preencha o **WhatsApp do noivo**. Ele é **obrigatório**, porque é para lá que os convidados mandam o comprovante.
  3. Salve e faça o **Pix de teste de R$ 1,00**.

  Enquanto a chave não for salva, o botão do Pix fica desligado.
- **Todos os presentes podem ser dados por Pix.** A opção pode ser desligada na mesma aba.
  - Ao tocar num presente "para a casa", o convidado escolhe **Levar o presente** ou **Mandar por Pix**, com o valor do item já preenchido. O **nome é obrigatório** nos dois casos.
  - No Pix, aparecem o **QR code** e o **copia e cola** com o valor certo, caindo na sua conta.
  - **O comprovante é obrigatório e fica no próprio site.** Depois de pagar, o convidado precisa **anexar o print, a foto ou o PDF do comprovante**. O botão "Enviar comprovante e concluir" só funciona com o arquivo anexado. O mesmo vale para as cotas da lua de mel.
  - Depois de concluir, aparece o botão **"Avisar o noivo no WhatsApp"**, com a mensagem pronta.
  - Um presente em Pix fica reservado em nome do convidado. **Se o comprovante não chegar em 3 horas**, a reserva é desfeita sozinha e o presente volta para a lista. Quem fechou a tela antes de anexar pode voltar em "Minhas escolhas" e tocar em "Anexar o comprovante do Pix".
  - No painel, cada Pix tem o botão **📎 Ver comprovante**. Ele só abre com a senha, porque o comprovante tem dados do banco. Enquanto o comprovante não chega, aparece "aguardando comprovante". Na lista de agradecimentos em Excel, aparece "comprovante ✓".
- **Fotos automáticas dos presentes (Google Imagens):**
  - **✦ Fotos automáticas** coloca uma foto em todos os presentes que ainda estão sem foto.
  - Em **Editar**, o botão **Buscar no Google** mostra várias opções para escolher.
  - Ao salvar um presente novo sem foto, o site busca uma sozinho.
  - As fotos são guardadas no banco do site. Assim, não somem se a loja apagar a imagem original.
  - **Precisa de uma chave:** a API oficial de busca do Google está fechada para novos clientes e será desligada em 01/01/2027. Por isso o site usa o **Serper.dev**, que entrega os mesmos resultados do Google Imagens. Crie uma conta grátis em serper.dev (2.500 buscas grátis), copie a API key e cadastre no Vercel como `SERPER_API_KEY`.
- Na primeira abertura, o sistema cria uma lista inicial de exemplo (panelas, air fryer, passagens…). Editem à vontade.

## Nossa história e galeria (desligada, pronta para ligar)
A seção fica **escondida** enquanto estiver vazia. Para ligar, no `index.html`, procure `historia:` dentro do `CONVITE` e preencha:
- `texto`: um parágrafo curto;
- `marcos`: a linha do tempo, por exemplo `{ quando: "2018", titulo: "O primeiro encontro", texto: "…" }`;
- `fotos`: crie a pasta `fotos/` aqui e coloque as fotos em JPG, de até cerca de 1600 px e 300 KB cada. Por exemplo: `{ arquivo: "fotos/01.jpg", legenda: "…" }`.

Basta um dos três para a seção aparecer. Ela entra depois de "Presença", com fotos em arco que deslizam para o lado e abrem em tela cheia. Para ver como fica antes de ter as fotos, abra o convite com `?historia=exemplo`.

**Modo demonstração:** abrindo `index.html`, `painel.html`, `presentes.html` ou `admin-presentes.html` direto do computador, ou com `?demo=1`, tudo funciona com dados de exemplo e sem servidor. Nos presentes, a chave Pix da demonstração é falsa.

## Publicar (uma vez só)
> Use um banco e um projeto **novos**. **Não** use o banco nem o site da BASE 2.

1. **MongoDB Atlas** (gratuito):
   - crie um cluster M0;
   - em Database Access, crie um usuário e uma senha;
   - em Network Access, libere `0.0.0.0/0`;
   - copie a *connection string*.
2. **Vercel:**
   - crie um projeto novo com **esta pasta (`convite-final/`)**, sem framework e com o build padrão;
   - em Settings → Environment Variables, cadastre:
     - `MONGODB_URI` = a connection string;
     - `MONGODB_DB` = `alvaro-priscila` (opcional);
     - `ADMIN_SENHA` = a senha do painel. Escolha uma senha forte e passe só para os noivos.
     - `SERPER_API_KEY` = a chave do serper.dev, para as fotos automáticas dos presentes (opcional).
   - faça o deploy. O Vercel instala o `mongodb` sozinho, a partir do `package.json`.
3. Depois do deploy:
   - troque o `og:image` do `index.html` e do `presentes.html` pelo endereço completo, `https://SEU-SITE/previa.png`;
   - no painel de presentes, preencha a chave Pix e faça o Pix de teste;
   - abra `https://SEU-SITE/painel.html`, entre com a senha e crie os convites.

**Limite do Vercel gratuito:** são 12 funções por projeto. O site usa **9**: 3 da confirmação, 5 dos presentes e 1 das fotos.

## Próximos passos
- **Site no ar:** https://convite-casamento-alvaro-e-priscila.vercel.app (GitHub ZaparoliDev/Convite-A-P, Vercel publica sozinho a cada envio).
- **Pendente:**
  - a URL final do site;
  - o QR code Pix (ou a chave) e o WhatsApp do noivo, preenchidos no painel de presentes;
  - a chave do serper.dev, se quiserem as fotos automáticas;
  - se quiserem, o texto, a linha do tempo e as fotos de "Nossa história".
- Antes de divulgar: confirmar e presentear de ponta a ponta em dois celulares (Android e iPhone).

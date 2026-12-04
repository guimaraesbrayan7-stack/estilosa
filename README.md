# Estilosa · Aluguéis — app de celular e notebook (grátis)

O app funciona como um aplicativo instalado no Android: tem ícone próprio, abre em tela cheia e aparece na lista de apps. No notebook ele abre pelo Chrome ou pelo Edge.
- **Os dados** ficam numa planilha do Google sua (grátis). O celular e o notebook veem a mesma coisa.
- **As fotos** das peças ficam numa pasta do seu Google Drive.
- **Sem internet** dá para continuar usando. O que ela fizer fica guardado no aparelho e é enviado sozinho quando a internet voltar. Só foto nova precisa de internet.
- **Ninguém precisa pagar nada:** Google Planilhas, Apps Script e GitHub Pages são grátis.

## O que tem no pacote

| Arquivo | O que é |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest`, `icons/` | O app, publicado pelo GitHub Pages em **https://guimaraesbrayan7-stack.github.io/estilosa/** |
| `apps-script/Code.gs` | O "servidor" que lê e grava na planilha. Vai para o Apps Script. |

---

## 1. Servidor no Google (uns 5 minutos, de preferência no computador)

1. Abra **script.google.com** e clique em **Novo projeto**. Apague o que estiver no editor, cole o conteúdo inteiro de `apps-script/Code.gs` e salve.
   - Também funciona colando em **Extensões > Apps Script** de uma planilha. No projeto avulso, o script cria sozinho a planilha **"Estilosa - Dados"**.
2. No topo, escolha a função **configurar** e clique em **Executar**.
   - O Google vai pedir autorização. Como o script é seu, aparece "O Google não verificou este app": clique em **Avançado > Acessar (não seguro)** e permita.
   - No **Registro de execução** aparecem a **senha do app** e o link da planilha. **Guarde a senha.**
   - A planilha ganha as abas **Peças, Aluguéis, Despesas e Config**, e o FU01 já vem cadastrado.
3. **Implantar > Nova implantação**. Na engrenagem, escolha **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (os dados só saem com a senha)
   - Clique em **Implantar** e copie o **URL do app da Web**, que termina em `/exec`.

> No iPhone, o editor do Apps Script não foi feito para celular. Se não tiver computador, tente pelo Safari em **aA > Solicitar site para computador**.

> Se um dia mudar o `Code.gs`: **Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar**. O endereço e a senha continuam os mesmos.
> A senha fica em **Configurações do projeto > Propriedades do script > SENHA**.

## 2. GitHub Pages (já está tudo neste repositório)

1. **Settings > Pages > Build and deployment**: Source **Deploy from a branch**, branch **main**, pasta **/(root)**. Clique em **Save**.
2. Em cerca de 1 minuto o app estará em **https://guimaraesbrayan7-stack.github.io/estilosa/**

O código é público, mas não tem dado nenhum nem senha nele.

## 3. Link de configuração (para não digitar nada no celular dela)

Monte este link trocando as duas partes:

```
https://guimaraesbrayan7-stack.github.io/estilosa/#u=URL_DO_APP_DA_WEB&k=SENHA
```

Exemplo: `https://guimaraesbrayan7-stack.github.io/estilosa/#u=https://script.google.com/macros/s/AKfy.../exec&k=3f9c...`

Ao abrir esse link, o app guarda a conexão sozinho e tira a senha da barra de endereço. Também dá para conectar pela tela **"Conectar à planilha"**, colando o endereço e a senha.

## 4. No celular Android da sua mãe

1. Mande o link do passo 3 no WhatsApp dela e peça para ela tocar. Ele abre no Chrome já conectado.
2. Toque no botão **"Instalar o app no celular"** que aparece no Início, ou em **⋮ > Instalar app** / **Adicionar à tela inicial**.
3. Pronto: o ícone **E** dourado fica na tela e na lista de apps.

## 5. No notebook

Abra o mesmo link do passo 3 no **Chrome** ou no **Edge**. Para ficar como programa, use o ícone de instalar (⊕) na barra de endereço. Os dados são os mesmos do celular.

---

## Bom saber

- **A planilha é a cópia de segurança.** Dá para baixar em Excel por **Arquivo > Fazer download**, ou pelo app em **Mais > Baixar cópia em Excel**.
- Pode olhar e até corrigir dados direto na planilha. Só **não renomeie as abas nem a primeira linha**. Datas: `2026-12-18` ou `18/12/2026`.
- Quando ela fica sem internet, aparece **"sem internet · N"** no topo do app: são as N alterações esperando para subir. Tocar nesse aviso força o envio.
- **Foto não aparece?** Confira se o arquivo na pasta **Estilosa - Fotos** do Drive está como "Qualquer pessoa com o link pode ver". O script já deixa assim sozinho.
- Celular e notebook mexendo no **mesmo** aluguel ao mesmo tempo: vale o último que salvou.
- O app procura novidades sozinho a cada minuto e toda vez que é aberto.

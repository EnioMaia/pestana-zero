# Palco Cifras — cifras fáceis para violão

App web instalável (PWA). Funciona sem internet depois da primeira abertura. As cifras ficam salvas só no aparelho.

## Como colocar no ar (para instalar no celular e no PC)
Câmera, microfone, instalação e modo offline só funcionam com o app hospedado em **https**. O jeito mais simples é o GitHub Pages:
1. Crie um repositório no GitHub e envie todos os arquivos desta pasta.
2. Em *Settings › Pages*, escolha a branch `main` e a pasta `/ (root)`.
3. Abra o endereço gerado (`https://SEU-USUARIO.github.io/NOME-DO-REPO/`).

Também funciona no Netlify ou no Vercel: é só arrastar a pasta.

## Instalar
- **Android (Chrome):** menu ⋮ › *Instalar app*. Depois de instalado, ele aparece na lista do "Compartilhar".
- **iPhone (Safari):** Compartilhar › *Adicionar à Tela de Início*.
- **Computador (Chrome/Edge):** ícone de instalar na barra de endereço.

## APK para Android (opcional)
Com o app já no ar, abra https://www.pwabuilder.com, cole o endereço e gere o pacote Android. O APK sai assinado e pronto para instalar.
Para capturar as teclas de volume (controle de selfie), é preciso uma versão nativa (Capacitor). Esse é o próximo passo.

## Arquivos
- `index.html`: telas e visual
- `core.js`: núcleo musical (leitura da cifra, transposição, dicionário de violão, simplificação, melhor capo)
- `app.js`: biblioteca, repertórios, modo palco, pedal/fone/câmera, ferramentas
- `sw.js` e `manifest.webmanifest`: instalação e modo offline

## Créditos

Ícones: [Phosphor Icons](https://phosphoricons.com) (licença MIT, © Phosphor Icons).
Sons do acompanhamento: bateria e percussão do [VCSL – Versilian Community Sample Library](https://github.com/sgossner/VCSL) (CC0); baixo, piano, piano elétrico, cordas, sanfona e órgão do FluidR3 GM de Frank Wen, via [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)).
Separação de faixas: modelo HTDemucs (Meta, MIT) em ONNX publicado por timcsy/demucs-web (MIT), rodando com ONNX Runtime Web (Microsoft, MIT); gravação das faixas com webm-muxer (Vanilagy, MIT).

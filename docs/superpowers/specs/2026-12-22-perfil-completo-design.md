# Perfil completo: país, bio, idiomas e interesses

**Pedido:** o perfil mostra o país, os idiomas que a pessoa fala com o nível de cada um, os interesses e uma bio, se ela quiser. Desenho aprovado em 2026-12-22.

- Tudo opcional, em **Perfil → Editar perfil**. O que fica vazio não aparece; o que é preenchido, todo mundo com conta vê, e a tela avisa.
- **País:** de uma lista, sem adivinhar. **Idiomas:** até 10, cada um com o nível que a própria pessoa escolhe (iniciante, básico, intermediário, avançado, fluente, nativo).
- **Interesses:** até 5, de uma lista pronta. Assim cada um lê na sua língua, e não há texto livre para moderar.
- **Bio:** até 160 letras, em uma linha só, com emojis.
- **Denunciar perfil:** a denúncia vai para `/moderacao`. O moderador mantém, apaga a bio ou apaga e suspende o autor.
- Quem está suspenso não põe nome nem bio novos, mas pode apagar os que tem.

## Decisões de quem construiu

- Os nomes de países e línguas vêm do navegador (`Intl.DisplayNames`), sem tradução à mão.
- A bio denunciada continua no ar até o moderador decidir; não some com 3 denúncias, como as publicações.
- Depois de uma decisão, a mesma pessoa pode denunciar o perfil de novo, porque a bio pode ter mudado.
- Apagar tira só a bio. O nome ofensivo não tem um botão próprio.

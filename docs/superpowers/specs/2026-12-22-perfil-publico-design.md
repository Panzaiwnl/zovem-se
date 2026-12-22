# Perfil público

**Pedido:** cada usuário tem um perfil público. **Por quê (suposição):** no feed, tocar no nome de alguém não levava a lugar nenhum.

## O que é

- Página `/pessoa/:username`, aberta pelo nome ou avatar em qualquer publicação. Só para quem tem conta.
- Mostra nome, `@usuario`, avatar, língua que estuda, mês em que entrou, sequência, nível, conquistas e publicações.
- Ações: pedir amizade, cancelar o pedido, aceitar ou recusar, mandar mensagem (amigos) e bloquear.
- Em `/perfil`, um link mostra a página como os outros a veem.

## O que nunca aparece

E-mail, motivo, meta do dia, mensagens e quantos erros a pessoa comete (o servidor manda o XP já somado). A foto continua só para amigos. A medalha da meta fica de fora, porque diria a meta, e a do primeiro episódio também, porque só o aparelho sabe dela.

## Caminhos considerados para o progresso

1. Cada um escolhe se mostra (era a recomendação).
2. **Aparece para todos: escolhido pelo usuário em 2026-12-22.**
3. Não aparece.

## Decisões de quem construiu

- Bloqueio, nos dois sentidos, responde igual a um `@usuario` que não existe.
- Sem mudança no banco.
- Os dias da sequência seguem o fuso de quem olha: perto da meia-noite, pode haver um dia de diferença.
- Os textos de privacidade do perfil e do primeiro uso do feed dizem o que passou a aparecer.
- Um aviso, uma vez por aparelho, conta a quem já tem conta (e a quem entra agora) o que passou a aparecer.

# Instruções do projeto AgroAmbiental

## Escopo autorizado
- Implantar o protótipo para uma única fazenda piloto (v1.2 em produção em https://criaart.site).
- Preservar interface e funcionalidades existentes; corrigir somente problemas necessários à implantação e registrar mudanças.
- Não implementar novos módulos, cadastro de usuários ou expansão para SST nesta fase.
- Exceção autorizada pelo dono em 03/12/2026: sincronização das inspeções salvas entre aparelhos (API em `server/`, SQLite). Não ampliar além disso sem nova autorização.

## VPS
- Inspecionar primeiro os serviços existentes, proxy, portas, domínios e certificados. Não sobrescrever configurações de outros projetos.
- Preferir subdomínio próprio e raiz web dedicada, contendo somente o HTML público. Usar o proxy existente, HTTPS e proteção de acesso no servidor (por exemplo, autenticação HTTP básica sobre HTTPS). Não incluir senhas, chaves ou backups no Git.
- Fazer backup das configurações que serão modificadas e validar a configuração (por exemplo, `nginx -t`) antes de recarregar o serviço. Se o domínio ou a estratégia de proxy não estiverem definidos, solicitar esses dados antes de publicar.
- Testar HTTPS, proteção de acesso e interface móvel; testar checklist, ação corretiva, foto, histórico, CSV, impressão e backup/restauração com dados fictícios. Não substituir dados reais.
- Informar URL de acesso, alterações realizadas, testes executados e limitações. Só inspeções salvas sincronizam; rascunho é local; conflito = última gravação vale.
- Testes de sincronização usam dados fictícios e devem ser apagados do banco depois (`systemctl stop agroambiental`, remover `/var/lib/agroambiental/agroambiental.db*`, iniciar de novo).

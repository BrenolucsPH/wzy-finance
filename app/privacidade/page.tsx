export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { privacyContact } from "../../lib/privacy-contact";
export const metadata: Metadata = { title: "Privacidade | WZY" };
export default function Privacy() {
  return (
    <main className="document-page">
      <h1>Privacidade no WZY</h1>
      <p>Atualizada em 24 de dezembro de 2026.</p>
      <p>
        Responsável pelo tratamento: quem opera esta instalação do WZY.
        {privacyContact && (
          <>
            {" "}
            Contato: <a href={"mailto:" + privacyContact}>{privacyContact}</a>.
          </>
        )}
      </p>
      <h2>Dados e finalidades</h2>
      <p>
        Tratamos nome, email, senha protegida por hash, preferências, registros
        financeiros e arquivos enviados para fornecer os recursos que você
        solicita. Registramos dispositivos, acessos, endereço IP e localização
        aproximada fornecida pela infraestrutura para proteger a conta. Essa
        localização pode ser imprecisa, especialmente com VPN ou rede móvel.
      </p>
      <p>
        O assistente consulta seus lançamentos no servidor do WZY, sem enviar
        perguntas ou registros a um serviço de IA. Para cotações, enviamos
        somente moeda e data ao Frankfurter. Não conectamos bancos
        automaticamente.
      </p>
      <h2>Infraestrutura e segurança</h2>
      <p>
        A aplicação é hospedada na Vercel; registros ficam no Neon/PostgreSQL e
        anexos no Vercel Blob privado. Esses fornecedores podem processar dados
        fora do Brasil conforme seus termos e a configuração do serviço. Usamos
        HTTPS, controle de acesso por usuário, sessões protegidas e criptografia
        de cópias diárias. Biometria é validada pelo dispositivo; recebemos
        apenas informações da chave pública.
      </p>
      <h2>Armazenamento e retenção</h2>
      <p>
        Registros e anexos permanecem enquanto sua conta existir. Eventos de
        segurança e cópias diárias são preservados até a exclusão da conta; não
        há exclusão automática por prazo. O cofre offline é opcional,
        criptografado com a senha local escolhida por você e permanece no
        dispositivo até ser removido. A senha local não pode ser recuperada pelo
        WZY.
      </p>
      <h2>Exclusão da conta</h2>
      <p>
        Em Configurações, você pode excluir sua conta a qualquer momento.
        Perfil, registros, comprovantes, cópias diárias, dispositivos e eventos
        de segurança são apagados, e a exclusão não pode ser desfeita. Cópias
        técnicas criptografadas, feitas antes de mudanças na estrutura do banco,
        podem conter dados antigos até serem revisadas pelo responsável.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Você pode acessar e corrigir seus dados no próprio WZY, levar uma cópia
        completa em JSON ou ZIP, desativar notificações e métricas e excluir sua
        conta.{" "}
        {privacyContact
          ? "Para confirmar tratamento, pedir informações sobre compartilhamento ou se opor a um uso, escreva para o contato acima. A identidade é verificada antes do atendimento."
          : "Para outros pedidos, fale com quem opera esta instalação."}{" "}
        Retenções exigidas por lei, quando houver, serão explicadas.
      </p>
      <h2>Métricas opcionais</h2>
      <p>
        Com sua escolha nas configurações de privacidade, registramos somente o
        identificador interno, o evento e o dia de uso e conclusão dos primeiros
        passos. Não incluímos descrições, valores financeiros ou conteúdo de
        perguntas. A opção começa desativada. Desativá-la interrompe a coleta
        futura; o que já foi registrado sai junto com a exclusão da conta.
      </p>
      <h2>Preferências e notificações</h2>
      <p>
        Usamos um cookie necessário para a sessão e armazenamento local para
        tema e recursos opcionais. Não incluímos rastreadores publicitários.
        Notificações exigem sua autorização e exibem lembretes genéricos; o
        serviço push do navegador recebe a inscrição e a mensagem protegida.
      </p>
      <p>
        <Link href="/">Voltar ao WZY</Link>
      </p>
    </main>
  );
}

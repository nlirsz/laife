
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        <Button
          onClick={() => navigate(-1)}
          variant="ghost"
          className="mb-6 text-white hover:text-gray-300"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-3xl text-center text-white">
              Política de Privacidade - LifeFlow
            </CardTitle>
            <p className="text-center text-gray-300 text-sm">
              Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>
          </CardHeader>
          <CardContent className="space-y-6 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold text-white mb-3">1. Informações que Coletamos</h2>
              <p className="mb-2">
                O LifeFlow coleta as seguintes informações quando você utiliza nossos serviços:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Informações de perfil básicas (nome, email) através do Google OAuth</li>
                <li>Dados de fitness do Google Fit (passos, calorias, atividades)</li>
                <li>Eventos do Google Calendar para análise de produtividade</li>
                <li>Histórico de músicas do Spotify para insights sobre humor</li>
                <li>Atividades esportivas do Strava</li>
                <li>Dados de jogos do Steam</li>
                <li>Posts públicos do Instagram</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">2. Como Utilizamos Suas Informações</h2>
              <p className="mb-2">
                Utilizamos seus dados exclusivamente para:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fornecer insights personalizados sobre sua vida e hábitos</li>
                <li>Gerar relatórios de produtividade e bem-estar</li>
                <li>Sincronizar dados entre suas diferentes plataformas</li>
                <li>Melhorar a experiência do usuário em nossa plataforma</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">3. Compartilhamento de Dados</h2>
              <p>
                <strong>Não compartilhamos, vendemos ou alugamos seus dados pessoais</strong> com terceiros. 
                Seus dados são utilizados exclusivamente dentro da plataforma LifeFlow para fornecer 
                os serviços solicitados.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">4. Segurança dos Dados</h2>
              <p>
                Implementamos medidas de segurança técnicas e organizacionais adequadas para proteger 
                seus dados contra acesso não autorizado, alteração, divulgação ou destruição.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">5. Seus Direitos</h2>
              <p className="mb-2">Você tem o direito de:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Acessar seus dados pessoais</li>
                <li>Corrigir dados incorretos</li>
                <li>Solicitar a exclusão de seus dados</li>
                <li>Revogar o consentimento a qualquer momento</li>
                <li>Desconectar integrações nas configurações do app</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">6. Retenção de Dados</h2>
              <p>
                Mantemos seus dados pelo tempo necessário para fornecer nossos serviços ou conforme 
                exigido por lei. Quando você excluir sua conta, todos os seus dados serão removidos 
                permanentemente.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">7. Cookies e Tecnologias Similares</h2>
              <p>
                Utilizamos cookies essenciais para autenticação e funcionamento do sistema. 
                Não utilizamos cookies de rastreamento ou publicidade.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">8. Alterações nesta Política</h2>
              <p>
                Podemos atualizar esta política ocasionalmente. Notificaremos sobre mudanças 
                significativas através do app ou por email.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-3">9. Contato</h2>
              <p>
                Para questões sobre esta política de privacidade, entre em contato conosco através do 
                email: privacy@lifeflow.app
              </p>
            </section>

            <section className="border-t border-gray-600 pt-6">
              <h2 className="text-xl font-semibold text-white mb-3">Consentimento</h2>
              <p>
                Ao utilizar o LifeFlow, você concorda com esta Política de Privacidade e 
                autoriza o processamento de seus dados conforme descrito acima.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

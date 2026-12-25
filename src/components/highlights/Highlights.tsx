import Reveal from '../reveal/Reveal';
import Step from '../step/Step';
import ClusterDemo from './cluster/ClusterDemo';
import TopicDemo from './topic/TopicDemo';

/** As skills mais pedidas, cada uma com o desenho dela em funcionamento */
const Highlights = () => (
  <>
    <section aria-labelledby="hexagonal-titulo">
      <Step scene="hexagonal" id="hexagonal">
        <Reveal>
          <h2 id="hexagonal-titulo" className="title">
            Arquitetura Hexagonal
          </h2>
          <p className="mt-6">
            A regra de negócio fica no centro. API, banco e segurança encaixam por fora e podem ser trocados sem mexer
            nela.
          </p>
          <p className="mt-4">
            É assim que implemento funcionalidades no trabalho. O desenho mostra o serviço de usuários do Conectados, meu
            projeto de código aberto.
          </p>
          <p className="mt-3">
            <a className="link" href="https://github.com/rudr1gu/user-conectados" target="_blank" rel="noreferrer">
              Ver o código
            </a>
          </p>
        </Reveal>
      </Step>
    </section>

    <section aria-labelledby="kafka-titulo">
      <Step scene="kafka" id="kafka" extra={<TopicDemo />}>
        <Reveal>
          <h2 id="kafka-titulo" className="title">
            Kafka
          </h2>
          <p className="mt-6">
            Com eventos, um serviço avisa e segue em frente, sem esperar o outro. Publique um e veja em qual partição
            ele cai.
          </p>
        </Reveal>
      </Step>
      <Step scene="kafka-msk" short>
        <Reveal>
          <h3 className="subtitle">A caminho do Amazon MSK.</h3>
          <p className="mt-4">
            No trabalho, participo da modernização que leva a mensageria Kafka para o Amazon MSK, o serviço gerenciado
            da AWS.
          </p>
        </Reveal>
      </Step>
    </section>

    <section aria-labelledby="aws-titulo">
      <Step scene="nuvem" id="aws" extra={<ClusterDemo />}>
        <Reveal>
          <h2 id="aws-titulo" className="title">
            AWS e Kubernetes
          </h2>
          <p className="mt-6">
            Participo da evolução das aplicações para o AWS EKS. Nele, o Kubernetes mantém no ar o número de réplicas
            que você pede, mesmo quando uma cai.
          </p>
        </Reveal>
      </Step>
    </section>

    <section aria-labelledby="entrega-titulo">
      <Step scene="esteira" id="entrega">
        <Reveal>
          <h2 id="entrega-titulo" className="title">
            CI/CD e segurança
          </h2>
          <p className="mt-6">
            O código só chega à produção depois de passar pela esteira, com GitHub Actions. Quando SonarQube, Fortify ou
            Trivy apontam uma falha, eu corrijo e o pacote segue.
          </p>
        </Reveal>
      </Step>
    </section>
  </>
);

export default Highlights;

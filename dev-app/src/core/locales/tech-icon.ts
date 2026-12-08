export interface TechIconMeta {
  icon: string;
  color: string;
}

export function getTechIconMeta(techName: string): TechIconMeta {
  const techLower = techName.toLowerCase().trim();

  if (techLower.includes('java')) return { icon: 'fa-brands fa-java', color: 'text-[#E76F00]' };
  if (techLower.includes('spring boot')) return { icon: 'fa-solid fa-leaf', color: 'text-[#6DB33F]' };
  if (techLower.includes('spring security')) return { icon: 'fa-solid fa-shield-halved', color: 'text-[#10B981]' };
  if (techLower.includes('spring profile') || techLower.includes('application.yml') || techLower.includes('.properties') || techLower.includes('configur') || techLower.includes('variables de entorno') || techLower.includes('environment')) {
    return { icon: 'fa-solid fa-sliders', color: 'text-[#0EA5E9]' };
  }
  if (techLower.includes('actuator')) return { icon: 'fa-solid fa-heart-pulse', color: 'text-[#10B981]' };
  if (techLower.includes('spring') || techLower.includes('feign') || techLower.includes('openfeign')) return { icon: 'fa-solid fa-bolt', color: 'text-[#6DB33F]' };
  if (techLower.includes('jpa') || techLower.includes('hibernate')) return { icon: 'fa-solid fa-database', color: 'text-[#59666C]' };
  if (techLower.includes('webflux') || techLower.includes('r2dbc')) return { icon: 'fa-solid fa-bolt', color: 'text-[#0EA5E9]' };
  if (techLower.includes('angular')) return { icon: 'fa-brands fa-angular', color: 'text-[#DD0031]' };
  if (techLower.includes('vue')) return { icon: 'fa-brands fa-vuejs', color: 'text-[#42B883]' };
  if (techLower.includes('react')) return { icon: 'fa-brands fa-react', color: 'text-[#61DAFB]' };
  if (techLower.includes('typescript') || techLower === 'ts') return { icon: 'fa-solid fa-code', color: 'text-[#3178C6]' };
  if (techLower.includes('javascript') || techLower.includes('es6') || techLower === 'js') return { icon: 'fa-brands fa-js', color: 'text-[#F7DF1E]' };
  if (techLower.includes('tailwind')) return { icon: 'fa-solid fa-wind', color: 'text-[#06B6D4]' };
  if (techLower.includes('html') || techLower.includes('css')) return { icon: 'fa-brands fa-html5', color: 'text-[#E34F26]' };
  if (techLower.includes('postgres')) return { icon: 'fa-solid fa-database', color: 'text-[#336791]' };
  if (techLower.includes('oracle')) return { icon: 'fa-solid fa-database', color: 'text-[#F80000]' };
  if (techLower.includes('sql server')) return { icon: 'fa-solid fa-server', color: 'text-[#CC292B]' };
  if (techLower.includes('sql') || techLower.includes('rdbms')) return { icon: 'fa-solid fa-table', color: 'text-[#F59E0B]' };
  if (techLower.includes('mongo')) return { icon: 'fa-solid fa-leaf', color: 'text-[#47A248]' };
  if (techLower.includes('redis')) return { icon: 'fa-solid fa-bolt', color: 'text-[#DC2626]' };
  if (techLower.includes('screaming')) return { icon: 'fa-solid fa-sitemap', color: 'text-[#EC4899]' };
  if (techLower.includes('microservicio') || techLower.includes('microservice')) return { icon: 'fa-solid fa-network-wired', color: 'text-[#10B981]' };
  if (techLower.includes('idempoten') || techLower.includes('resilien')) return { icon: 'fa-solid fa-shield-check', color: 'text-[#10B981]' };
  if (techLower.includes('rest') || techLower.includes('api')) return { icon: 'fa-solid fa-network-wired', color: 'text-[#F59E0B]' };
  if (techLower.includes('inyección') || techLower.includes('injection') || techLower === 'di') return { icon: 'fa-solid fa-plug', color: 'text-[#3B82F6]' };
  if (techLower.includes('clean') || techLower.includes('hexagonal') || techLower.includes('arquitectura')) return { icon: 'fa-solid fa-diagram-project', color: 'text-[#8B5CF6]' };
  if (techLower.includes('solid')) return { icon: 'fa-solid fa-cubes', color: 'text-[#8B5CF6]' };
  if (techLower.includes('patron') || techLower.includes('pattern') || techLower.includes('gof')) return { icon: 'fa-solid fa-puzzle-piece', color: 'text-[#F59E0B]' };
  if (techLower.includes('bigdecimal') || techLower.includes('bigzero') || techLower.includes('cálculo') || techLower.includes('calculo')) return { icon: 'fa-solid fa-calculator', color: 'text-[#3B82F6]' };
  if (techLower.includes('report') || techLower.includes('informe')) return { icon: 'fa-solid fa-chart-pie', color: 'text-[#F59E0B]' };
  if (techLower.includes('dto')) return { icon: 'fa-solid fa-box-open', color: 'text-[#8B5CF6]' };
  if (techLower.includes('validac') || techLower.includes('validation')) return { icon: 'fa-solid fa-clipboard-check', color: 'text-[#10B981]' };
  if (techLower.includes('excepc') || techLower.includes('exception')) return { icon: 'fa-solid fa-triangle-exclamation', color: 'text-[#EF4444]' };
  if (techLower.includes('slf4j') || techLower.includes('logback') || techLower.includes('log') || techLower.includes('trazabil') || techLower.includes('traceab')) {
    return { icon: 'fa-solid fa-file-lines', color: 'text-[#6366F1]' };
  }
  if (techLower.includes('ambiente') || techLower.includes('profile')) return { icon: 'fa-solid fa-sliders', color: 'text-[#0EA5E9]' };
  if (techLower.includes('telecom')) return { icon: 'fa-solid fa-tower-cell', color: 'text-[#0284C7]' };
  if (techLower.includes('ksh') || techLower.includes('korn') || techLower.includes('scripting')) return { icon: 'fa-solid fa-terminal', color: 'text-[#22C55E]' };
  if (techLower.includes('jboss') || techLower.includes('wildfly') || techLower.includes('migracion') || techLower.includes('heredado')) return { icon: 'fa-solid fa-arrows-rotate', color: 'text-[#E0234E]' };
  if (techLower.includes('docker')) return { icon: 'fa-brands fa-docker', color: 'text-[#2496ED]' };
  if (techLower.includes('kubernetes') || techLower.includes('k8s')) return { icon: 'fa-solid fa-dharmachakra', color: 'text-[#326CE5]' };
  if (techLower.includes('jenkins')) return { icon: 'fa-brands fa-jenkins', color: 'text-[#D33833]' };
  if (techLower.includes('github')) return { icon: 'fa-brands fa-github', color: 'text-[#24292E] dark:text-[#F3F4F6]' };
  if (techLower.includes('git')) return { icon: 'fa-brands fa-git-alt', color: 'text-[#F05032]' };
  if (techLower.includes('linux') || techLower.includes('bash')) return { icon: 'fa-brands fa-linux', color: 'text-[#FCC624]' };
  if (techLower.includes('python')) return { icon: 'fa-brands fa-python', color: 'text-[#3776AB]' };
  if (techLower.includes('postman') || techLower.includes('swagger') || techLower.includes('openapi')) return { icon: 'fa-solid fa-file-code', color: 'text-[#FF6C37]' };
  if (techLower.includes('testcontainer')) return { icon: 'fa-brands fa-docker', color: 'text-[#2496ED]' };
  if (techLower.includes('playwright')) return { icon: 'fa-solid fa-masks-theater', color: 'text-[#2EAD33]' };
  if (techLower.includes('junit') || techLower.includes('mockito') || techLower.includes('test') || techLower.includes('pruebas') || techLower.includes('vitest')) return { icon: 'fa-solid fa-vial-circle-check', color: 'text-[#2563EB]' };
  if (techLower.includes('sonar')) return { icon: 'fa-solid fa-magnifying-glass-chart', color: 'text-[#4B92DB]' };
  if (techLower.includes('kafka')) return { icon: 'fa-solid fa-bolt', color: 'text-[#8B5CF6]' };
  if (techLower.includes('camunda') || techLower.includes('bpmn')) return { icon: 'fa-solid fa-gears', color: 'text-[#E11D48]' };
  if (techLower.includes('drool') || techLower.includes('regla')) return { icon: 'fa-solid fa-brain', color: 'text-[#F59E0B]' };
  if (techLower.includes('grafana')) return { icon: 'fa-solid fa-chart-line', color: 'text-[#F46800]' };
  if (techLower.includes('prometheus') || techLower.includes('alertmanager')) return { icon: 'fa-solid fa-fire-flame-curved', color: 'text-[#E6522C]' };
  if (techLower.includes('opentelemetry') || techLower.includes('otel') || techLower.includes('jaeger') || techLower.includes('zipkin') || techLower.includes('tracing')) {
    return { icon: 'fa-solid fa-route', color: 'text-[#06B6D4]' };
  }
  if (techLower.includes('loki') || techLower.includes('kibana') || techLower.includes('elastic') || techLower.includes('logstash') || techLower.includes('elk')) {
    return { icon: 'fa-solid fa-magnifying-glass-chart', color: 'text-[#00BFB3]' };
  }
  if (techLower.includes('datadog') || techLower.includes('new relic') || techLower.includes('sentry') || techLower.includes('micrometer') || techLower.includes('monitoreo') || techLower.includes('monitoring') || techLower.includes('observabil')) {
    return { icon: 'fa-solid fa-wave-square', color: 'text-[#632CA6] dark:text-[#A855F7]' };
  }
  if (techLower.includes('aws') || techLower.includes('amazon') || techLower.includes('ec2') || techLower.includes('s3') || techLower.includes('ecs') || techLower.includes('eks') || techLower.includes('lambda')) {
    return { icon: 'fa-brands fa-aws', color: 'text-[#FF9900]' };
  }
  if (techLower.includes('azure')) return { icon: 'fa-brands fa-microsoft', color: 'text-[#0078D4]' };
  if (techLower.includes('gcp') || techLower.includes('google cloud') || techLower.includes('cloud run')) {
    return { icon: 'fa-brands fa-google', color: 'text-[#4285F4]' };
  }
  if (techLower.includes('cloudflare') || techLower.includes('vercel') || techLower.includes('netlify') || techLower.includes('cloud')) {
    return { icon: 'fa-solid fa-cloud', color: 'text-[#38BDF8]' };
  }
  if (techLower.includes('terraform') || techLower.includes('helm') || techLower.includes('argocd') || techLower.includes('ansible')) {
    return { icon: 'fa-solid fa-cubes-stacked', color: 'text-[#7B42BC]' };
  }
  if (techLower.includes('nginx')) return { icon: 'fa-solid fa-server', color: 'text-[#009639]' };
  if (techLower.includes('github actions') || techLower.includes('gitlab') || techLower.includes('ci/cd')) {
    return { icon: 'fa-solid fa-gears', color: 'text-[#2088FF]' };
  }
  if (techLower.includes('rabbitmq')) return { icon: 'fa-solid fa-envelope-open-text', color: 'text-[#FF6600]' };
  if (techLower.includes('keycloak') || techLower.includes('oauth') || techLower.includes('jwt') || techLower.includes('seguridad') || techLower.includes('security')) {
    return { icon: 'fa-solid fa-shield-halved', color: 'text-[#10B981]' };
  }
  if (techLower.includes('graphql') || techLower.includes('grpc') || techLower.includes('websocket')) {
    return { icon: 'fa-solid fa-arrows-left-right', color: 'text-[#E10098]' };
  }
  if (techLower.includes('rag') || techLower.includes('llm') || techLower.includes('agent') || techLower.includes('skill') || techLower.includes('langchain') || techLower.includes('langgraph') || techLower.includes('pgvector') || techLower.includes('qdrant') || techLower.includes('ollama') || techLower === 'ia' || techLower.includes('ai')) {
    return { icon: 'fa-solid fa-brain', color: 'text-[#A855F7]' };
  }
  if (techLower.includes('maven')) return { icon: 'fa-solid fa-cubes', color: 'text-[#C71A36]' };
  if (techLower.includes('lógica de negocio') || techLower.includes('business logic')) {
    return { icon: 'fa-solid fa-sitemap', color: 'text-[#F59E0B]' };
  }
  if (techLower.includes('vite')) return { icon: 'fa-solid fa-bolt', color: 'text-[#646CFF]' };
  if (techLower.includes('pinia')) return { icon: 'fa-solid fa-database', color: 'text-[#FFD859]' };
  if (techLower.includes('vault')) return { icon: 'fa-solid fa-vault', color: 'text-[#FFEC6E]' };
  if (techLower.includes('mapstruct')) return { icon: 'fa-solid fa-right-left', color: 'text-[#10B981]' };
  if (techLower.includes('blaze')) return { icon: 'fa-solid fa-filter', color: 'text-[#F97316]' };
  if (techLower.includes('chart')) return { icon: 'fa-solid fa-chart-line', color: 'text-[#FF6384]' };
  if (techLower.includes('zod')) return { icon: 'fa-solid fa-shield-check', color: 'text-[#3E67B1]' };
  if (techLower.includes('bruno')) return { icon: 'fa-solid fa-flask', color: 'text-[#F59E0B]' };
  if (techLower.includes('uuid')) return { icon: 'fa-solid fa-fingerprint', color: 'text-[#0EA5E9]' };
  if (techLower.includes('astro')) return { icon: 'fa-solid fa-rocket', color: 'text-[#BC52EE]' };
  if (techLower.includes('svelte')) return { icon: 'fa-solid fa-fire', color: 'text-[#FF3E00]' };
  if (techLower.includes('bootstrap')) return { icon: 'fa-brands fa-bootstrap', color: 'text-[#7952B3]' };

  return { icon: 'fa-solid fa-code', color: 'text-[#F59E0B]' };
}

export function getExperienceSectionIconMeta(kind: string, explicitIcon?: string): TechIconMeta {
  if (explicitIcon && explicitIcon.trim().length > 0) {
    return { icon: explicitIcon, color: 'text-[#F59E0B]' };
  }
  switch (kind) {
    case 'details':
      return { icon: 'fa-solid fa-circle-info', color: 'text-[#F59E0B]' };
    case 'problems':
      return { icon: 'fa-solid fa-triangle-exclamation', color: 'text-[#F97316]' };
    case 'blockers':
      return { icon: 'fa-solid fa-ban', color: 'text-[#EF4444]' };
    case 'solutions':
      return { icon: 'fa-solid fa-lightbulb', color: 'text-[#10B981]' };
    case 'architecture':
      return { icon: 'fa-solid fa-diagram-project', color: 'text-[#8B5CF6]' };
    case 'achievements':
      return { icon: 'fa-solid fa-trophy', color: 'text-[#F59E0B]' };
    case 'stack':
      return { icon: 'fa-solid fa-layer-group', color: 'text-[#10B981]' };
    case 'multimedia':
      return { icon: 'fa-regular fa-images', color: 'text-[#0EA5E9]' };
    default:
      return { icon: 'fa-solid fa-bookmark', color: 'text-[#F59E0B]' };
  }
}

export function getStackSectionIconMeta(sectionName: string, explicitIcon?: string): TechIconMeta {
  if (explicitIcon && explicitIcon.trim().length > 0) {
    return { icon: explicitIcon, color: 'text-[#F59E0B]' };
  }
  const lower = sectionName.toLowerCase().trim();
  if (lower.includes('monitor') || lower.includes('observab') || lower.includes('métric') || lower.includes('metric') || lower.includes('log') || lower.includes('traz')) {
    return { icon: 'fa-solid fa-chart-line', color: 'text-[#F46800]' };
  }
  if (lower.includes('cloud') || lower.includes('aws') || lower.includes('azure') || lower.includes('gcp') || lower.includes('nube')) {
    return { icon: 'fa-solid fa-cloud', color: 'text-[#38BDF8]' };
  }
  if (lower.includes('orquest') || lower.includes('infra') || lower.includes('devops') || lower.includes('ci/cd') || lower.includes('deploy')) {
    return { icon: 'fa-solid fa-dharmachakra', color: 'text-[#326CE5]' };
  }
  if (lower.includes('base') || lower.includes('data') || lower.includes('sql') || lower.includes('persist')) {
    return { icon: 'fa-solid fa-database', color: 'text-[#10B981]' };
  }
  if (lower.includes('seguridad') || lower.includes('security') || lower.includes('auth')) {
    return { icon: 'fa-solid fa-shield-halved', color: 'text-[#10B981]' };
  }
  if (lower.includes('mensaj') || lower.includes('event') || lower.includes('messag') || lower.includes('stream')) {
    return { icon: 'fa-solid fa-bolt', color: 'text-[#8B5CF6]' };
  }
  if (lower.includes('test') || lower.includes('calidad') || lower.includes('qa')) {
    return { icon: 'fa-solid fa-vial-circle-check', color: 'text-[#2563EB]' };
  }
  if (lower.includes('frontend') || lower.includes('ui') || lower.includes('web')) {
    return { icon: 'fa-solid fa-laptop-code', color: 'text-[#61DAFB]' };
  }
  if (lower.includes('backend') || lower.includes('api') || lower.includes('micro')) {
    return { icon: 'fa-solid fa-server', color: 'text-[#F59E0B]' };
  }
  if (lower.includes('ia') || lower.includes('ai') || lower.includes('rag') || lower.includes('agent')) {
    return { icon: 'fa-solid fa-brain', color: 'text-[#A855F7]' };
  }
  return { icon: 'fa-solid fa-layer-group', color: 'text-[#8B5CF6]' };
}

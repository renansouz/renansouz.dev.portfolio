import { getProjects } from "@/lib/projects";
import { site } from "@/lib/site";


// Resumo em texto puro para assistentes de IA (padrão llms.txt).
export function GET() {
  const projects = getProjects("pt");
  const body = `# Renan Souza

> Desenvolvedor que cria sites, lojas online, sistemas e apps para empresas, com projetos entregues no Brasil, Canadá, Estados Unidos e Portugal. Atende em português, inglês e espanhol.

- Site: ${site.url}
- Contato: ${site.email} · WhatsApp +${site.whatsapp}
- LinkedIn: ${site.linkedin}
- GitHub: ${site.github}

## Serviços

- Site e landing page
- Catálogo ou loja online
- Sistemas e apps sob medida
- IA aplicada ao negócio

## Projetos

${projects.map((p) => `- [${p.title}](${site.url}/projetos/${p.slug}): ${p.summary}${p.stack.length ? ` Stack: ${p.stack.join(", ")}.` : ""}`).join("\n")}

## Idiomas

- Português: ${site.url}/
- English: ${site.url}/en
- Español: ${site.url}/es
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

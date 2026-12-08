// Dados fixos do site. Troque o número do WhatsApp antes de publicar.
export const site = {
  name: "Renan Souza",
  // Formato internacional, só números (ex.: 5521999999999).
  whatsapp: "5500000000000",
  email: "renanss2005@gmail.com",
  linkedin: "https://www.linkedin.com/in/renansilvadev",
  github: "https://github.com/renansouz",
  url: "https://renansouzadev.com.br",
  timezone: "America/Vancouver",
  // Música da abertura. Coloque o arquivo em public/audio/ e escreva o caminho aqui,
  // ex.: "/audio/abertura.mp3". Deixe null para usar a trilha gerada no navegador.
  introTrack: null as string | null,
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

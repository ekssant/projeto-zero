import Link from "next/link";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllArticles } from "@/content/articles";

export const metadata = {
  title: "Artigos",
  description:
    "Artigos sobre aprendizagem, transtornos, psicopedagogia e intervenções baseadas em evidências.",
  alternates: { canonical: "/artigos" },
};

export default async function ArtigosPage() {
  const articles = await getAllArticles();

  return (
    <div className="flex flex-col min-h-screen background">
      <main id="conteudo" className="flex-grow">
        <section className="px-4 py-12 lg:py-20">
          <div className="mx-auto max-w-4xl">
            <SectionHeading
              title="Artigos"
              description="Conteúdo educativo sobre aprendizagem. Não substitui o atendimento profissional."
            />
          </div>
        </section>

        <section className="px-4 pb-16 lg:pb-24">
          <div className="mx-auto max-w-7xl grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Card key={article.slug} className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {article.summary !== article.title && (
                    <p className="text-sm text-text leading-relaxed mb-4">
                      {article.summary}
                    </p>
                  )}
                  <Link
                    href={`/artigos/${article.slug}`}
                    aria-label={`Ler artigo: ${article.title}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                  >
                    Ler artigo <span aria-hidden="true">→</span>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

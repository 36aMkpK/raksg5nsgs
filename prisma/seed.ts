import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const genres = [
    ["action", "Էքշն", "Боевик", "Action"],
    ["drama", "Դրամա", "Драма", "Drama"],
    ["sci-fi", "Գիտաֆանտաստիկա", "Фантастика", "Science Fiction"],
    ["thriller", "Թրիլլեր", "Триллер", "Thriller"],
    ["crime", "Քրեական", "Криминал", "Crime"],
  ] as const;

  for (const [slug, nameHy, nameRu, nameEn] of genres) {
    await prisma.genre.upsert({
      where: { slug },
      update: { nameHy, nameRu, nameEn },
      create: { slug, nameHy, nameRu, nameEn },
    });
  }

  const countries = [
    ["US", "ԱՄՆ", "США", "United States"],
    ["GB", "Մեծ Բրիտանիա", "Великобритания", "United Kingdom"],
    ["DE", "Գերմանիա", "Германия", "Germany"],
    ["AM", "Հայաստան", "Армения", "Armenia"],
  ] as const;

  for (const [code, nameHy, nameRu, nameEn] of countries) {
    await prisma.country.upsert({
      where: { code },
      update: { nameHy, nameRu, nameEn },
      create: { code, nameHy, nameRu, nameEn },
    });
  }

  const movies = [
    {
      slug: "interstellar-2014",
      titleHy: "Ինտերստելլար",
      titleRu: "Интерстеллар",
      titleEn: "Interstellar",
      originalTitle: "Interstellar",
      year: 2014,
      runtime: 169,
      ageRating: "12+",
      rating: 8.7,
      popularity: 98,
      published: true,
      featured: true,
    },
    {
      slug: "the-dark-knight-2008",
      titleHy: "Մութ ասպետը",
      titleRu: "Тёмный рыцарь",
      titleEn: "The Dark Knight",
      originalTitle: "The Dark Knight",
      year: 2008,
      runtime: 152,
      ageRating: "16+",
      rating: 9.0,
      popularity: 96,
      published: true,
      featured: true,
    },
  ];

  for (const movie of movies) {
    await prisma.movie.upsert({
      where: { slug: movie.slug },
      update: movie,
      create: movie,
    });
  }

  console.log("HDFilms database seed completed.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Все пути к фото собираются только здесь.
// Чтобы обновить фото, положите в public/img файл с тем же именем.
const base = `${import.meta.env.BASE_URL}img`

export const cutoutUrl = (id) => `${base}/${id}.webp`
export const livePhotoUrls = (id) => ['a', 'b', 'c'].map((letter) => `${base}/p/${id}${letter}.jpg`)
export const finishUrl = (tone) => `${base}/new-${tone}.webp`

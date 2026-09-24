
// export async function <МЕТОД>(req: NextRequest) {
//     // 1. Забрать тело запроса как есть (не парсить, не пересобирать)
//     const body = await req.text()   // или req.body для multipart/стриминга

//     // 2. Переслать на бэк с теми же заголовками, что важны бэку
//     const backendRes = await fetch(`${BACKEND_URL}/путь/на/бэке`, {
//         method: "<МЕТОД>",
//         headers: {
//             "Content-Type": req.headers.get("content-type") ?? "application/json",
//             cookie: req.headers.get("cookie") ?? "",
//         },
//         body,
//     })

//     // 3. Вернуть ответ бэка как есть — тот же статус, то же тело
//     return forwardResponse(backendRes)
// }
"use client";
import { useEffect, useRef, useState } from "react";
import Overview from "./Overview";
import { repo, commit, questions, answers, report } from "./data";
const role = "Младший backend-разработчик";
function LinkRow({ icon, title, sub, url }) {
  return (
    <a className="row" href={url} target="_blank" rel="noreferrer">
      <i>{icon}</i>
      <span>
        <strong>{title}</strong>
        <small>{sub}</small>
      </span>
      <b>↗</b>
    </a>
  );
}
function Materials() {
  return (
    <>
      <LinkRow
        icon="▤"
        title="Презентация «Мультибанк»"
        sub="Решение команды · PDF"
        url="/multibank.pdf"
      />
      <LinkRow
        icon="‹›"
        title="FinPulse на GitHub"
        sub="Исходный код · зафиксированный коммит"
        url={commit}
      />
      <LinkRow
        icon="▧"
        title="Резюме участника"
        sub="Демонстрационный профиль · TXT"
        url="/resume.txt"
      />
      <LinkRow
        icon="↗"
        title="VTB API Hackathon 2025"
        sub="Страница чемпионата"
        url="https://apihack.vtb.ru/"
      />
    </>
  );
}
export default function Home() {
  const [page, P] = useState(0),
    [live, L] = useState(false),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [modeTest, MT] = useState(false);
  const [name, N] = useState("Марк Поздников"),
    [job, J] = useState(role),
    [desc, D] = useState("Разработка банковских интеграций и обработка данных"),
    [url, U] = useState(repo),
    [pdf, F] = useState(null),
    [cv, C] = useState(null),
    [areas, A] = useState(["Backend"]),
    [active, S] = useState(null),
    [result, R] = useState(null),
    [mockAnswers, M] = useState([...answers]),
    [mockDone, MD] = useState(false);
  const [useDemoPdf, setUseDemoPdf] = useState(true);
  const interview = useRef(null);
  const showingQuestions = page === 1 && (live ? !!active : modeTest);
  useEffect(() => {
    if (showingQuestions) interview.current?.focus({ preventScroll: false });
  }, [showingQuestions]);
  const nav = ["Обзор", "Соискателю", "Рекрутеру"];
  function go(i) {
    P(i);
    E("");
    window.scrollTo(0, 0);
  }
  async function run(stage) {
    B(true);
    E("");
    try {
      const context =
        stage === "questions" ? { name, job, desc, repo: url, areas } : active;
      const f = new FormData();
      f.set("stage", stage);
      f.set("context", JSON.stringify({ ...context, source: undefined }));
      if (pdf && stage === "questions") f.set("pdf", pdf);
      if (!pdf && useDemoPdf && stage === "questions") f.set("demoPdf", "1");
      if (active) f.set("source", active.source);
      const r = await fetch("/api/trial", { method: "POST", body: f });
      const body = await r.json();
      if (!r.ok) throw Error(body.error);
      if (stage === "questions") {
        S({
          ...context,
          questions: body.data.questions,
          answers: body.data.questions.map(() => ""),
          source: body.source,
        });
        R(null);
      } else {
        R(body.data);
        go(2);
      }
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  const test = live ? active?.questions : modeTest ? questions : null,
    ans = live ? active?.answers : mockAnswers;
  const profile = live ? active?.name : name,
    passport = live ? result : report;
  return (
    <>
      <header>
        <div className="brand">
          <em>»</em> Отклик
        </div>
        <nav>
          {nav.map((n, i) => (
            <button
              key={n}
              className={page === i ? "sel" : ""}
              onClick={() => go(i)}
            >
              {n}
            </button>
          ))}
        </nav>
        <div className="toggle" role="group" aria-label="Режим просмотра">
          {["Демо", "Реальный пример"].map((s, i) => (
            <button
              disabled={busy}
              className={live === !!i ? "sel" : ""}
              aria-pressed={live === !!i}
              key={s}
              onClick={() => {
                L(!!i);
                E("");
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </header>
      <main>
        {page === 0 ? (
          <>
            <Overview
              live={live}
              onStart={() => go(1)}
              onReport={() => {
                L(false);
                go(2);
              }}
            />
            <details className="sources">
              <summary>Материалы примера · презентация, код и резюме</summary>
              <Materials />
            </details>
          </>
        ) : (
          <>
            <div className="heading">
              <div>
                <label>VTB API HACKATHON 2025</label>
                <h1>
                  {page === 1 ? "Отклик на вакансию" : "Кабинет рекрутера"}
                </h1>
              </div>
            </div>
            <ol className="progress" aria-label="Этапы отклика">
              {[
                "Материалы участника",
                "Мини-интервью",
                "Материалы для интервью",
              ].map((step, i) => (
                <li
                  key={step}
                  aria-current={
                    (page === 2 ? (passport ? 2 : 0) : test ? 1 : 0) === i
                      ? "step"
                      : undefined
                  }
                >
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
            {page === 1 ? (
              <div className="grid">
                <section>
                  <label>ВАКАНСИЯ</label>
                  <h2>{live ? job : role}</h2>
                  <p>
                    {live
                      ? desc
                      : "Разработка банковских интеграций и обработка данных"}
                  </p>
                  {live && !active ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        run("questions");
                      }}
                    >
                      <h3>Материалы отклика</h3>
                      <label>
                        Резюме
                        <input
                          type="file"
                          accept=".pdf,.txt"
                          onChange={(e) => C(e.target.files[0])}
                        />
                      </label>
                      <label>
                        Чемпионат
                        <select>
                          <option>VTB API Hackathon 2025</option>
                        </select>
                      </label>
                      <label>
                        Имя кандидата
                        <input
                          required
                          value={name}
                          onChange={(e) => N(e.target.value)}
                        />
                      </label>
                      <label>
                        Ссылка на GitHub
                        <input
                          type="url"
                          value={url}
                          onChange={(e) => U(e.target.value)}
                        />
                      </label>
                      <label>
                        Своя презентация · PDF до 20 МБ
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={(e) => F(e.target.files[0])}
                        />
                      </label>
                      {!pdf && (
                        <label className="chip">
                          <input
                            type="checkbox"
                            checked={useDemoPdf}
                            onChange={(e) => setUseDemoPdf(e.target.checked)}
                          />
                          Использовать презентацию «Мультибанк»
                        </label>
                      )}
                      <h3>Зоны ответственности</h3>
                      {["Backend", "Frontend", "Аналитика", "Продукт"].map(
                        (s) => (
                          <label className="chip" key={s}>
                            <input
                              type="checkbox"
                              checked={areas.includes(s)}
                              onChange={() =>
                                A(
                                  areas.includes(s)
                                    ? areas.filter((a) => a !== s)
                                    : [...areas, s],
                                )
                              }
                            />
                            {s}
                          </label>
                        ),
                      )}
                      <p>
                        OpenRouter передаст модели фрагменты материалов и ваши
                        ответы.
                      </p>
                      <button
                        disabled={busy || !areas.length}
                        className="primary"
                      >
                        Составить тест
                      </button>
                    </form>
                  ) : (
                    <>
                      <h3>{live ? active.name : "Марк Поздников"}</h3>
                      <p>
                        {live
                          ? active.areas.join(", ")
                          : "Backend и аналитика · демонстрационный отклик"}
                      </p>
                      {!live && (
                        <>
                          <p>
                            В резюме указано участие в VTB API Hackathon. К
                            отклику приложены презентация и код командного
                            проекта «Мультибанк».
                          </p>
                          <details>
                            <summary>Резюме и решение команды</summary>
                            <Materials />
                          </details>
                        </>
                      )}
                      {!live && !test && (
                        <button className="primary" onClick={() => MT(true)}>
                          Пройти тест
                        </button>
                      )}
                    </>
                  )}
                </section>
                <section>
                  <label>МИНИ-ИНТЕРВЬЮ</label>
                  <h2 ref={interview} tabIndex={-1}>
                    Вопросы по решению
                  </h2>
                  {test ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (live) run("report");
                        else {
                          MD(true);
                          go(2);
                        }
                      }}
                    >
                      {!live && (
                        <p>
                          Ответы для демо уже заполнены. Прочитайте их и
                          откройте результат глазами рекрутера.
                        </p>
                      )}
                      {test.map((q, i) => (
                        <label key={q}>
                          {i + 1}. {q}
                          <textarea
                            required
                            value={ans[i]}
                            onChange={(e) => {
                              const a = [...ans];
                              a[i] = e.target.value;
                              if (live) S({ ...active, answers: a });
                              else M(a);
                            }}
                          />
                        </label>
                      ))}
                      <button
                        disabled={busy || ans.some((x) => !x.trim())}
                        className="primary"
                      >
                        {live
                          ? "Подготовить разбор ответов"
                          : "Посмотреть результат глазами рекрутера"}
                      </button>
                    </form>
                  ) : (
                    <p>
                      {live
                        ? "Добавьте материалы и укажите свой вклад. Вопросы появятся здесь."
                        : "Откройте тест, чтобы попробовать сценарий участника."}
                    </p>
                  )}
                </section>
              </div>
            ) : (
              <div className="grid">
                <section>
                  <label>
                    {live ? "ПРОФИЛЬ КАНДИДАТА" : "ДЕМОНСТРАЦИОННЫЙ РАЗБОР"}
                  </label>
                  <h2>
                    {live ? profile || "Ожидается отклик" : "Марк Поздников"}
                  </h2>
                  {live && !active ? (
                    <>
                      <p>
                        Для кейса уже подготовлена вакансия
                        backend-разработчика. При необходимости измените её
                        задачи.
                      </p>
                      <button className="primary" onClick={() => go(1)}>
                        Перейти к отклику →
                      </button>
                    </>
                  ) : live ? (
                    <>
                      {pdf && (
                        <LinkRow
                          icon="▤"
                          title={pdf.name}
                          url={URL.createObjectURL(pdf)}
                        />
                      )}
                      {!pdf && useDemoPdf && (
                        <LinkRow
                          icon="▤"
                          title="Презентация «Мультибанк»"
                          url="/multibank.pdf"
                        />
                      )}
                      {cv && (
                        <LinkRow
                          icon="▧"
                          title={cv.name}
                          url={URL.createObjectURL(cv)}
                        />
                      )}
                      {active.repo && (
                        <LinkRow
                          icon="‹›"
                          title="Репозиторий решения"
                          url={active.repo}
                        />
                      )}
                    </>
                  ) : (
                    <details>
                      <summary>Материалы кандидата</summary>
                      <Materials />
                    </details>
                  )}
                  {passport &&
                    Object.entries({
                      source: "Видно в источнике",
                      claim: "Со слов кандидата",
                      task: "Показал в мини-задаче",
                      check: "Осталось проверить",
                    }).map(([k, t]) => (
                      <div key={k}>
                        <h3>{t}</h3>
                        <p>
                          {!live &&
                          mockDone &&
                          mockAnswers.some((v, i) => v !== answers[i]) &&
                          k === "task"
                            ? "Ответы самостоятельного прогона доступны в истории. Оценку в режиме примера проводит рекрутер."
                            : passport[k]}
                        </p>
                      </div>
                    ))}
                  {(live ? active : true) && (
                    <details>
                      <summary>История взаимодействия с ИИ и ответы</summary>
                      {(live ? active.questions : questions).map((q, i) => (
                        <div key={q}>
                          <h3>{q}</h3>
                          <p>
                            {(live
                              ? active.answers
                              : mockDone
                                ? mockAnswers
                                : answers)[i] || "Ответ ещё не дан"}
                          </p>
                        </div>
                      ))}
                    </details>
                  )}
                </section>
                <section>
                  {live && (
                    <>
                      <label>НАСТРОЙКА ВАКАНСИИ</label>
                      <h2>Роль и позиция</h2>
                      <label>
                        Название
                        <input
                          disabled={!!active || busy}
                          value={job}
                          onChange={(e) => J(e.target.value)}
                        />
                      </label>
                      <label>
                        Задачи позиции
                        <textarea
                          disabled={!!active || busy}
                          value={desc}
                          onChange={(e) => D(e.target.value)}
                        />
                      </label>
                    </>
                  )}
                  <h2>Что спросить на интервью</h2>
                  {passport ? (
                    ["screen", "tech"].map((k, i) => (
                      <div key={k}>
                        <h3>{i ? "Созвон с командой" : "Скрининг"}</h3>
                        {passport[k].map((q) => (
                          <p key={q}>{q}</p>
                        ))}
                      </div>
                    ))
                  ) : (
                    <p>Вопросы появятся после завершения теста.</p>
                  )}
                </section>
              </div>
            )}
            {busy && <p role="status">Готовим материалы…</p>}
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </main>
      <footer>Независимый прототип для Changellenge »</footer>
    </>
  );
}

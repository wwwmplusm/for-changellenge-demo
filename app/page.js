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
  const [applicationStarted, setApplicationStarted] = useState(false);
  const [demoAttachments, setDemoAttachments] = useState({});
  const [submittedAnswers, setSubmittedAnswers] = useState(null);
  const [name, N] = useState("Марк Поздников"),
    [job, J] = useState(role),
    [desc, D] = useState("Разработка банковских интеграций и обработка данных"),
    [url, U] = useState(repo),
    [pdf, F] = useState(null),
    [cv, C] = useState(null),
    [areas, A] = useState(["Backend"]),
    [active, S] = useState(null),
    [result, R] = useState(null),
    [mockAnswers, M] = useState(questions.map(() => ""));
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
        R({ ...body.data, submittedAnswers: context.answers });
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
  const candidateStep = test ? 2 : applicationStarted ? 1 : 0;
  const demoSubmitted = !live && submittedAnswers !== null;
  const hasDemoMaterials =
    demoAttachments.resume &&
    demoAttachments.github &&
    demoAttachments.presentation;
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
            <section className="marketExamples">
              <h2>Как зарубежные платформы подтверждают навыки</h2>
              <p><strong>Credly.</strong> Чтобы получить бейдж Kyndryl, специалист описывает свой вклад в клиентский проект и прикладывает подтверждение клиента или технического руководителя. <a href="https://credly.com/org/kyndryl/badge/kufm-expert-professional">Критерии Kyndryl</a></p>
              <p><strong>Vervoe.</strong> После практического задания рекрутер получает карточку с ответами кандидата, оценками по навыкам и вопросами для собеседования. <a href="https://help.vervoe.com/hc/en-us/articles/7455847226644-Candidate-Share-Cards">Пример карточки</a></p>
              <p><strong>CodeSignal.</strong> Работодатель может открыть решение и посмотреть, как кандидат писал код. Для тестов с прокторингом отдельно доступен результат проверки соблюдения правил. <a href="https://support.codesignal.com/hc/en-us/articles/22112130416535-Quick-Start-Guide-Assessments">Как проходит проверка</a></p>
            </section>
          </>
        ) : (
          <>
            <div className="heading">
              <div>
                <span className="roleLabel">
                  {page === 1
                    ? "Вы смотрите как кандидат"
                    : "Вы смотрите как рекрутер"}
                </span>
                <h1>
                  {page === 2
                    ? "Кабинет рекрутера"
                    : ["Вакансия", "Материалы отклика", "Индивидуальный тест"][
                        candidateStep
                      ]}
                </h1>
              </div>
            </div>
            <ol className="progress" aria-label="Этапы отклика">
              {["Вакансия", "Материалы", "Тест", "Кабинет рекрутера"].map(
                (step, i) => (
                  <li
                    key={step}
                    aria-current={
                      (page === 2 ? 3 : candidateStep) === i
                        ? "step"
                        : undefined
                    }
                  >
                    {i + 1}. {step}
                  </li>
                ),
              )}
            </ol>
            {page === 1 ? (
              <div className={test ? "grid candidateGrid" : "candidateLayout"}>
                <section className="vacancy">
                  <label>{live ? "ВАКАНСИЯ" : "ДЕМО-ВАКАНСИЯ"}</label>
                  <h2>{live ? job : role}</h2>
                  <p>
                    {live
                      ? desc
                      : "Разработка банковских интеграций и обработка данных"}
                  </p>
                  {!applicationStarted && !test ? (
                    <>
                      {!live && (
                        <ul className="vacancyTasks">
                          <li>
                            Подключать API банков и обрабатывать ответы
                            сервисов.
                          </li>
                          <li>
                            Продумывать поведение продукта при сбоях интеграций.
                          </li>
                        </ul>
                      )}
                      <button
                        className="primary"
                        onClick={() => {
                          setApplicationStarted(true);
                          window.scrollTo(0, 0);
                        }}
                      >
                        Откликнуться на вакансию →
                      </button>
                    </>
                  ) : live && !active ? (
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
                  ) : !test ? (
                    <>
                      <h3>Что приложить к отклику</h3>
                      <p>
                        VTB API Hackathon 2025 · «Мультибанк» · Backend и
                        аналитика
                      </p>
                      <div className="attachmentList">
                        {[
                          [
                            "resume",
                            "Резюме",
                            "resume.txt",
                            "Прикрепить резюме",
                          ],
                          [
                            "github",
                            "Репозиторий GitHub",
                            "Graf_Monte-Cristo_VTB",
                            "Добавить GitHub",
                          ],
                          [
                            "presentation",
                            "Презентация решения",
                            "Мультибанк.pdf",
                            "Прикрепить презентацию",
                          ],
                        ].map(([key, label, file, action]) => (
                          <div key={key} className="attachmentRow">
                            <div>
                              <strong>{label}</strong>
                              <small>
                                {demoAttachments[key]
                                  ? file
                                  : "Ожидает добавления"}
                              </small>
                            </div>
                            {demoAttachments[key] ? (
                              <span role="status" className="attachmentStatus">
                                ✓ Добавлено
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="secondary"
                                onClick={() =>
                                  setDemoAttachments((previous) => ({
                                    ...previous,
                                    [key]: true,
                                  }))
                                }
                              >
                                {action}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        className="primary"
                        disabled={!hasDemoMaterials}
                        onClick={() => MT(true)}
                      >
                        Составить тест
                      </button>
                    </>
                  ) : (
                    <>
                      <h3>Материалы для теста</h3>
                      <p>
                        {live
                          ? active.areas.join(", ")
                          : "Резюме, GitHub и презентация добавлены"}
                      </p>
                      {!live && (
                        <details>
                          <summary>Посмотреть материалы</summary>
                          <Materials />
                        </details>
                      )}
                    </>
                  )}
                </section>
                {test && (
                  <section>
                    <label>МИНИ-ИНТЕРВЬЮ</label>
                    <h2 ref={interview} tabIndex={-1}>
                      Вопросы по решению
                    </h2>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (live) run("report");
                        else {
                          setSubmittedAnswers([...mockAnswers]);
                          go(2);
                        }
                      }}
                    >
                      {!live && (
                        <p>
                          Ответьте на вопросы или вставьте готовые ответы, чтобы
                          пройти демо.
                        </p>
                      )}
                      {test.map((q, i) => (
                        <div className="testQuestion" key={q}>
                          <label>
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
                          {!live && (
                            <button
                              type="button"
                              className="secondary"
                              onClick={() =>
                                M((previous) =>
                                  previous.map((answer, index) =>
                                    index === i ? answers[i] : answer,
                                  ),
                                )
                              }
                            >
                              Вставить пример ответа {i + 1}
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        disabled={busy || ans.some((x) => !x.trim())}
                        className="primary"
                      >
                        {live
                          ? "Подготовить разбор ответов"
                          : "Отправить отклик и перейти в кабинет рекрутера"}
                      </button>
                    </form>
                  </section>
                )}
              </div>
            ) : (
              <>
                {passport && (
                  <section className="inbox" aria-label="Входящие отклики">
                    <h2>Входящие отклики</h2>
                    <div className="inboxRow">
                      <div>
                        <strong>{live ? profile : "Марк Поздников"}</strong>
                        <small>{live ? active.job : role}</small>
                      </div>
                      <span>
                        {live || demoSubmitted
                          ? "Новый отклик"
                          : "Пример отклика"}
                      </span>
                    </div>
                  </section>
                )}
                <div className="grid recruiterGrid">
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
                    {passport && (
                      <h3 className="reportTitle">Характеристика кандидата</h3>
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
                            submittedAnswers &&
                            submittedAnswers.some((v, i) => v !== answers[i]) &&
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
                                ? (result?.submittedAnswers ?? [])
                                : (submittedAnswers ?? answers))[i] ||
                                "Ответ ещё не дан"}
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
              </>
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

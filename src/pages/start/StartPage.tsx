import { allDone, starsTotal, useGame } from "@/entities/game";
import { useNavFocus } from "@/shared/lib";
import {
  Button,
  IconHelp,
  IconNote,
  IconPlay,
  IconSnow,
  IconSparkle,
  IconStar,
  Snowman,
  Tree,
} from "@/shared/ui";

export function StartPage() {
  const { state, dispatch } = useGame();
  useNavFocus([]);
  const hasProgress = state.completed.some(Boolean);
  const done = state.completed.filter(Boolean).length;
  const finished = allDone(state.completed);

  return (
    <div className="page start screen-enter">
      <div className="start-tree" aria-hidden>
        <Tree lit />
      </div>
      <div className="start-snowman" aria-hidden>
        <Snowman />
      </div>
      <div className="start-inner scroll">
        <div className="stagger">
          <div className="start-kicker">
            <IconSnow /> Новогодний квест для детей и взрослых
          </div>
          <h1 className="start-title">
            Спасти <em>Новый год!</em>
          </h1>
          <p className="start-story">
            Вьюговей разбил волшебные куранты и спрятал <b>6 нот</b> по зимнему
            королевству. Пройди логические и музыкальные испытания, верни ноты —
            и Новый год наступит!
          </p>
          <div className="start-chips">
            <span className="chip">
              <IconSparkle /> 6 испытаний
            </span>
            <span className="chip">
              <IconStar /> Логика
            </span>
            <span className="chip">
              <IconNote /> Музыкальные загадки
            </span>
            <span className="chip">
              <IconSnow /> Снеговик-помощник
            </span>
          </div>
          <div
            className="start-diff"
            role="radiogroup"
            aria-label="Режим сложности"
          >
            <Button
              role="radio"
              aria-checked={state.difficulty === "kids"}
              className={`diff ${state.difficulty === "kids" ? "sel" : ""}`}
              onClick={() => dispatch({ type: "SET_DIFFICULTY", d: "kids" })}
            >
              <span className="diff-ico kids">
                <IconSnow />
              </span>
              <span className="diff-name">Детский · 5+</span>
              <span className="diff-desc">
                Меньше раундов, медленная музыка, помощники
              </span>
            </Button>
            <Button
              role="radio"
              aria-checked={state.difficulty === "adult"}
              className={`diff ${state.difficulty === "adult" ? "sel" : ""}`}
              onClick={() => dispatch({ type: "SET_DIFFICULTY", d: "adult" })}
            >
              <span className="diff-ico adult">
                <IconStar />
              </span>
              <span className="diff-name">Взрослый</span>
              <span className="diff-desc">
                Хитрые загадки, быстрые мелодии, без поблажек
              </span>
            </Button>
          </div>
          <div className="start-actions">
            {hasProgress ? (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  initial
                  onClick={() => dispatch({ type: "CONTINUE" })}
                >
                  <IconPlay />{" "}
                  {finished ? "Встретить Новый год!" : "Продолжить квест"}
                </Button>
                <Button onClick={() => dispatch({ type: "START_QUEST" })}>
                  Начать заново
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                size="lg"
                initial
                onClick={() => dispatch({ type: "START_QUEST" })}
              >
                <IconPlay /> Начать квест
              </Button>
            )}
            <Button onClick={() => dispatch({ type: "SET_HELP", v: true })}>
              <IconHelp /> Как играть
            </Button>
          </div>
          {hasProgress && (
            <p className="start-save">
              Сохранено: {done}/6 нот · ★ {starsTotal(state.stars)}/18
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

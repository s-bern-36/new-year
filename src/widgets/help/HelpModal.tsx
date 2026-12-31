import { useGame } from "@/entities/game";
import { useNavFocus } from "@/shared/lib";
import {
  Button,
  IconCheck,
  IconNote,
  IconSnow,
  IconSoundOn,
  IconStar,
  Modal,
} from "@/shared/ui";

export function HelpModal() {
  const { dispatch } = useGame();
  const close = () => dispatch({ type: "SET_HELP", v: false });
  useNavFocus([]);

  return (
    <Modal label="Как играть" onClose={close} wide>
      <div className="help">
        <h2>Как играть</h2>
        <div className="help-sec">
          <IconNote />
          <p>
            <b>Цель.</b> Вьюговей разбил куранты! Пройди 6 испытаний, собери 6
            нот — и Новый год наступит.
          </p>
        </div>
        <div className="help-sec">
          <IconCheck />
          <p>
            <b>Управление.</b> Пульт ТВ или клавиатура: стрелки — выбор,
            OK/Enter — действие, Esc/Back — меню. Мышь и касания тоже работают.
          </p>
        </div>
        <div className="help-sec">
          <IconSnow />
          <p>
            <b>Подсказки.</b> На весь квест — 3 снежинки-подсказки. Снеговик
            Пломбир подскажет, но трать их с умом!
          </p>
        </div>
        <div className="help-sec">
          <IconStar />
          <p>
            <b>Звёзды.</b> Без ошибок — 3 звезды, 1–2 ошибки — 2, больше — 1.
            Пройденные испытания можно переиграть и улучшить результат.
          </p>
        </div>
        <div className="help-sec">
          <IconSoundOn />
          <p>
            <b>Звук.</b> Музыкальные задания нужно слушать! Кнопка динамика
            сверху включает и выключает весь звук одним нажатием.
          </p>
        </div>
        <div className="help-sec">
          <IconStar />
          <p>
            <b>Режимы.</b> «Детский» — меньше раундов, медленные мелодии и
            помощники. «Взрослый» — хитрые загадки и быстрый темп.
          </p>
        </div>
        <Button variant="primary" initial onClick={close}>
          Понятно!
        </Button>
      </div>
    </Modal>
  );
}

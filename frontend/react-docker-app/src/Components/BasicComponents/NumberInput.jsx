import { useTranslation } from "react-i18next";
import { Button, InputGroup, InputNumber } from "rsuite";

export const NumberInput = ({
  number,
  setNumber,
  text,
  placeholder,
  min,
  max,
  step,
  ...props
}) => {
  return (
    <>
      <label>{text}</label>
      <InputGroup>
        <InputGroup.Button
          onClick={() => {
            if (min !== undefined && number === min) {
              return;
            } else setNumber(number - step);
          }}
        >
          -
        </InputGroup.Button>
        <InputNumber
          min={min}
          max={max}
          step={step}
          className={"custom-input-number"}
          value={number}
          onChange={(e) => setNumber(Number(e))}
          placeholder={placeholder}
        />
        <InputGroup.Button
          onClick={() => {
            if (max !== undefined && number === max) {
              return;
            } else setNumber(number + step);
          }}
        >
          +
        </InputGroup.Button>
      </InputGroup>
    </>
  );
};

export const RatingInput = ({
  value,
  setValue,
  text,
  onClick,
  readOnly,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <InputNumber
      props
      readOnly={readOnly}
      size="md"
      style={{ marginTop: "10px" }}
      prefix={text}
      postfix={
        <Button size="sm" onClick={onClick} disabled={readOnly}>
          {t("send")}
        </Button>
      }
      min={0}
      max={5}
      className={"custom-input-number"}
      value={value}
      onChange={(e) => setValue(Math.round(Number(e) * 10) / 10)}
    />
  );
};

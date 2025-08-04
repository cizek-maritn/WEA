import { Input, InputGroup } from "rsuite";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import { useState } from "react";

const PasswordInput = ({ value, setValue }) => {
  const [visible, setVisible] = useState(false);

  const handleChange = () => {
    setVisible(!visible);
  };
  return (
    <InputGroup inside>
      <Input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => setValue(e)}
      />
      <InputGroup.Button onClick={handleChange}>
        {visible ? <FaRegEye /> : <FaRegEyeSlash />}
      </InputGroup.Button>
    </InputGroup>
  );
};
export default PasswordInput;

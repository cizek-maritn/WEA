import { useTranslation } from "react-i18next";
import {
  Button,
  Divider,
  Form,
  Input,
  Panel,
  Text,
  useToaster,
  VStack,
} from "rsuite";
import PasswordInput from "../BasicComponents/PasswordInput";
import { useContext, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  AppContext,
  USER_LOGEDIN,
} from "../../Provider/AppProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import Loader from "../BasicComponents/Loader";
import Messages from "../BasicComponents/Messages";

const LogIn = () => {
  const toaster = useToaster();
  const { t } = useTranslation();
  const { dispatch } = useContext(AppContext);
  const defaultValues = { email: "", password: "" };
  const { control, handleSubmit } = useForm({ defaultValues });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const messages = Messages();
  const onSubmit = (data) => {
    var success = false;
    setLoading(true);
    axios
      .post(basicUrl + "/login", {
        email: data.email,
        password: data.password,
      })
      .then((response) => {
        dispatch({
          type: USER_LOGEDIN,
          payload: { jwt: response.data.accessToken },
        });
        success = true;
      })
      .catch((error) => {
        setLoading(false);
        toaster.push(messages.loginErrorMessage, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .finally(async () => {
        if (success) {
          setLoading(false);
          toaster.push(messages.loginSuccessMessage, {
            placement: "topCenter",
            duration: 3000,
          });
          navigate("/");
        }
      });
  };
  if (loading) {
    return <Loader />;
  }
  return (
    <Panel
      header={<Text size={"16px"}>{t("signIn")}</Text>}
      bordered
      style={{ width: 400 }}
    >
      <Form fluid onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Form.Group>
              <Form.ControlLabel>{t("email")}</Form.ControlLabel>
              <Input
                id={field.name}
                value={field.value}
                onChange={field.onChange}
              />
            </Form.Group>
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <Form.Group>
              <Form.ControlLabel>{t("password")}</Form.ControlLabel>
              <PasswordInput value={field.value} setValue={field.onChange} />
            </Form.Group>
          )}
        />
        <Divider />
        <VStack spacing={10}>
          <Button appearance="primary" block type="submit">
            {t("signIn")}
          </Button>
          {/*<a href="">{t("forgotPassword")}</a>*/}
        </VStack>
      </Form>
    </Panel>
  );
};
export default LogIn;

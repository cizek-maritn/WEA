import { useTranslation } from "react-i18next";
import { Message } from "rsuite";

const Messages = () => {
  const { t } = useTranslation();
  return {
    loginErrorMessage: (
      <Message showIcon type="error" header={t("loginFailed")}>
        {t("loginFailedDesc")}
      </Message>
    ),
    loginSuccessMessage: (
      <Message type="success" header={t("loginSuccess")}>
        {t("loginSuccessDesc")}
      </Message>
    ),
    registerSuccessMessage: (
      <Message type="success" header={t("registerSuccess")}>
        {t("registerSuccessDesc")}
      </Message>
    ),
    registerErrorMessage: (message) => (
      <Message showIcon type="error" header={t("registerFailed") /*TODO*/}>
        {message}
      </Message>
    ),
    orderSentErrorMessage: (
      <Message type="error" header={t("orderSentError")}>
        {t("orderSentErrorDesc")}
      </Message>
    ),
    orderSentMessage: (
      <Message type="success" header={t("orderSent")}>
        {t("orderSentDesc")}
      </Message>
    ),
    profileEditedMessage: (
      <Message type="success" header={t("editProfileSuccess")}>
        {t("editProfileSuccessDesc")}
      </Message>
    ),
    editProfileUnseccesful: (
      <Message type="error" header={t("editProfileUnseccesful")}>
        {t("editProfileUnseccesfulDesc")}
      </Message>
    ),
    userLoggedOut: (
      <Message type="info" header={t("userLoggedOut")}>
        {t("userLoggedOutDesc")}
      </Message>
    ),
    addedToFavorites: (
      <Message type="success" header={t("addedToFavorites")}>
        {t("addedToFavoritesDesc")}
      </Message>
    ),
    removedFromFavorites: (
      <Message type="warning" header={t("removedFromFavorites")}>
        {t("removedFromFavoritesDesc")}
      </Message>
    ),
  };
};

export default Messages;

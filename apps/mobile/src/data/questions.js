import { friendsLightQuestions } from "./questions/friendsLightQuestions";
import { friendsMediumQuestions } from "./questions/friendsMediumQuestions";
import { friendsDeepQuestions } from "./questions/friendsDeepQuestions";
import { romanticLightQuestions } from "./questions/romanticLightQuestions";
import { romanticMediumQuestions } from "./questions/romanticMediumQuestions";
import { romanticDeepQuestions } from "./questions/romanticDeepQuestions";

export const questionBank = {
  friends: {
    light: friendsLightQuestions,
    medium: friendsMediumQuestions,
    deep: friendsDeepQuestions,
  },
  romantic: {
    light: romanticLightQuestions,
    medium: romanticMediumQuestions,
    deep: romanticDeepQuestions,
  },
};

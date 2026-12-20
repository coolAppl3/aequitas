import { ChangeEvent } from 'react';
import {
  validateDisplayName,
  validateEmail,
  validateNewPassword,
  validateUsername,
} from '../../utils/validation/accountValidation';

type FormData = {
  displayName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = {
  displayName: string | null;
  username: string | null;
  email: string | null;
  password: string | null;
  confirmPassword: string | null;
};

type SignUpFormValidationState = {
  formData: FormData;
  formErrors: FormErrors;
};

export const initialSignUpFormValidationState: SignUpFormValidationState = {
  formData: {
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  },

  formErrors: {
    displayName: null,
    username: null,
    email: null,
    password: null,
    confirmPassword: null,
  },
};

type ValidateField = {
  type: 'validateField';
  payload: ChangeEvent<HTMLInputElement>;
};

type ValidateAllFields = {
  type: 'validateAllFields';
  payload: null;
};

type AddFieldError = {
  type: 'addFieldError';
  payload: { errMessage: string; errReason: string };
};

export default function signUpFormValidationReducer(
  state: SignUpFormValidationState,
  action: ValidateField | ValidateAllFields | AddFieldError
): SignUpFormValidationState {
  const { type, payload } = action;

  if (type === 'validateAllFields') {
    const { email, username, displayName, password, confirmPassword } = state.formData;

    const updatedState: SignUpFormValidationState = {
      ...state,
      formErrors: {
        email: validateEmail(email),
        username: validateUsername(username),
        displayName: validateDisplayName(displayName),
        password:
          validateNewPassword(password) ||
          (password === username ? `Password and username can't match.` : null),
        confirmPassword: confirmPassword === password ? null : `Passwords don't match.`,
      },
    };

    return updatedState;
  }

  if (type === 'addFieldError') {
    const { errMessage, errReason } = payload;

    const errFieldRecord: Record<string, string> = {
      invalidEmail: 'email',
      invalidUsername: 'username',
      invalidDisplayName: 'displayName',
      invalidPassword: 'password',

      emailTaken: 'email',
      usernameTaken: 'username',
      passwordMatchesUsername: 'password',
    };

    const fieldName: string | undefined = errFieldRecord[errReason];

    if (!fieldName) {
      return state;
    }

    const updatedState: SignUpFormValidationState = {
      ...state,
      formErrors: {
        ...state.formErrors,
        [fieldName]: errMessage,
      },
    };

    return updatedState;
  }

  const { name, value } = payload.target;

  if (name === 'email' || name === 'username' || name === 'displayName') {
    const updatedState: SignUpFormValidationState = {
      formData: {
        ...state.formData,
        [name]: value,
      },

      formErrors: {
        ...state.formErrors,
        [name]: fieldValidators[name](value),
      },
    };

    return updatedState;
  }

  if (name === 'password') {
    const { confirmPassword } = state.formData;

    const updatedState: SignUpFormValidationState = {
      formData: {
        ...state.formData,
        password: value,
      },

      formErrors: {
        ...state.formErrors,
        password: validateNewPassword(value),
        confirmPassword: value === confirmPassword ? null : `Passwords don't match.`,
      },
    };

    return updatedState;
  }

  if (name === 'confirmPassword') {
    const { password } = state.formData;

    const updatedState: SignUpFormValidationState = {
      formData: {
        ...state.formData,
        confirmPassword: value,
      },

      formErrors: {
        ...state.formErrors,
        confirmPassword: value === password ? null : `Passwords don't match.`,
      },
    };

    return updatedState;
  }

  return state;
}

const fieldValidators = {
  displayName: validateDisplayName,
  username: validateUsername,
  email: validateEmail,
} as const;

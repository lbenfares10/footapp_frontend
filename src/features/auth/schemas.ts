import * as yup from "yup";

/* -------------------------------------------------------------------------- */
/*                                 Base Schemas                               */
/* -------------------------------------------------------------------------- */

export const emailSchema = yup
    .string()
    .trim()
    .lowercase()
    .email("Format d’email invalide.")
    .required("L’email est requis.");

export const passwordSchema = yup
    .string()
    .trim()
    .min(8, "Au moins 8 caractères.")
    .matches(/[a-z]/, "Au moins une minuscule.")
    .matches(/[A-Z]/, "Au moins une majuscule.")
    .matches(/[0-9]/, "Au moins un chiffre.")
    .required("Le mot de passe est requis.");

export const requiredString = (message: string) => yup.string().trim().required(message);

/* -------------------------------------------------------------------------- */
/*                               Form Schemas                                 */
/* -------------------------------------------------------------------------- */

export const loginSchema = yup.object({
    email: emailSchema,
    password: passwordSchema,
});

export const registerSchema = yup.object({
    nom: requiredString("Le nom est requis."),
    prenom: requiredString("Le prénom est requis."),
    email: emailSchema,
    password: passwordSchema,
    ville: requiredString("La ville est requise."),
    pays: yup.string().required("Le pays est requis."),
    niveauJeu: yup.string().required("Le niveau de jeu est requis."),
    positionPreferee: yup.string().required("La position préférée est requise."),
});

export const resetPasswordSchema = yup.object({
    token: requiredString("Le code est requis."),
    password: passwordSchema,
    confirmPassword: yup
        .string()
        .oneOf([yup.ref("password")], "Les mots de passe ne correspondent pas.")
        .required("La confirmation est requise."),
});

// Re-export types
export type LoginFormValues = yup.InferType<typeof loginSchema>;
export type RegisterFormValues = yup.InferType<typeof registerSchema>;
export type ResetFormValues = yup.InferType<typeof resetPasswordSchema>;

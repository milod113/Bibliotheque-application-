<?php

return [
    'boolean' => 'Le champ :attribute doit être vrai ou faux.',
    'confirmed' => 'La confirmation du champ :attribute ne correspond pas.',
    'current_password' => 'Le mot de passe est incorrect.',
    'email' => 'Le champ :attribute doit être une adresse email valide.',
    'exists' => 'La valeur sélectionnée pour :attribute est invalide.',
    'image' => 'Le champ :attribute doit être une image.',
    'in' => 'La valeur sélectionnée pour :attribute est invalide.',
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'max' => [
        'file' => 'Le fichier :attribute ne doit pas dépasser :max Ko.',
        'numeric' => 'Le champ :attribute ne doit pas dépasser :max.',
        'string' => 'Le champ :attribute ne doit pas dépasser :max caractères.',
    ],
    'min' => [
        'numeric' => 'Le champ :attribute doit être au moins :min.',
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
    ],
    'prohibited' => 'Le champ :attribute n’est pas autorisé.',
    'regex' => 'Le format du champ :attribute est invalide.',
    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être un texte.',
    'unique' => 'Cette valeur de :attribute est déjà utilisée.',
    'password' => ['mixed' => 'Le mot de passe doit contenir des majuscules et des minuscules.', 'letters' => 'Le mot de passe doit contenir des lettres.', 'symbols' => 'Le mot de passe doit contenir un symbole.', 'numbers' => 'Le mot de passe doit contenir un chiffre.', 'uncompromised' => 'Ce mot de passe est trop courant.'],

    'attributes' => [
        'name' => 'nom', 'email' => 'email', 'password' => 'mot de passe', 'matricule' => 'matricule',
        'phone' => 'téléphone', 'title' => 'titre', 'authors' => 'auteur(s)', 'category_id' => 'spécialité',
        'isbn' => 'ISBN', 'year' => 'année', 'pages' => 'pages', 'cover' => 'couverture', 'reader' => 'lecteur',
        'barcode' => 'code-barres', 'name_fr' => 'nom en français', 'name_ar' => 'nom en arabe', 'login' => 'identifiant',
    ],
];

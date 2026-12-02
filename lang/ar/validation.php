<?php

return [
    'boolean' => 'يجب أن تكون قيمة :attribute صحيحة أو خاطئة.',
    'confirmed' => 'تأكيد :attribute غير مطابق.',
    'current_password' => 'كلمة المرور غير صحيحة.',
    'email' => 'يجب أن يكون :attribute بريدًا إلكترونيًا صالحًا.',
    'exists' => 'القيمة المختارة لـ :attribute غير صالحة.',
    'image' => 'يجب أن يكون :attribute صورة.',
    'in' => 'القيمة المختارة لـ :attribute غير صالحة.',
    'integer' => 'يجب أن يكون :attribute عددًا صحيحًا.',
    'max' => [
        'file' => 'يجب ألا يتجاوز حجم :attribute :max كيلوبايت.',
        'numeric' => 'يجب ألا تتجاوز قيمة :attribute :max.',
        'string' => 'يجب ألا يتجاوز :attribute :max حرفًا.',
    ],
    'min' => [
        'numeric' => 'يجب أن تكون قيمة :attribute على الأقل :min.',
        'string' => 'يجب أن يحتوي :attribute على :min أحرف على الأقل.',
    ],
    'prohibited' => 'الحقل :attribute غير مسموح.',
    'regex' => 'صيغة :attribute غير صالحة.',
    'required' => 'الحقل :attribute مطلوب.',
    'string' => 'يجب أن يكون :attribute نصًا.',
    'unique' => 'قيمة :attribute مستخدمة من قبل.',
    'password' => ['mixed' => 'يجب أن تحتوي كلمة المرور على أحرف كبيرة وصغيرة.', 'letters' => 'يجب أن تحتوي كلمة المرور على أحرف.', 'symbols' => 'يجب أن تحتوي كلمة المرور على رمز.', 'numbers' => 'يجب أن تحتوي كلمة المرور على رقم.', 'uncompromised' => 'كلمة المرور هذه شائعة جدًا.'],

    'attributes' => [
        'name' => 'الاسم', 'email' => 'البريد الإلكتروني', 'password' => 'كلمة المرور', 'matricule' => 'الرقم الوظيفي',
        'phone' => 'الهاتف', 'title' => 'العنوان', 'authors' => 'المؤلف', 'category_id' => 'التخصص',
        'isbn' => 'ISBN', 'year' => 'السنة', 'pages' => 'عدد الصفحات', 'cover' => 'الغلاف', 'reader' => 'القارئ',
        'barcode' => 'الرمز الشريطي', 'name_fr' => 'الاسم بالفرنسية', 'name_ar' => 'الاسم بالعربية', 'login' => 'المعرّف',
    ],
];

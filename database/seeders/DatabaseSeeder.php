<?php

namespace Database\Seeders;

use App\Enums\CopyStatus;
use App\Enums\ReservationStatus;
use App\Models\Book;
use App\Models\Category;
use App\Models\Copy;
use App\Models\Loan;
use App\Models\Reservation;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (Setting::DEFAULTS as $key => $value) {
            Setting::put($key, $value);
        }

        $services = collect([
            ['Cardiologie', 'أمراض القلب'],
            ['Pédiatrie', 'طب الأطفال'],
            ['Urgences', 'الاستعجالات'],
            ['Chirurgie générale', 'الجراحة العامة'],
            ['Gynécologie-obstétrique', 'طب النساء والتوليد'],
            ['Médecine interne', 'الطب الداخلي'],
            ['Radiologie', 'الأشعة'],
            ['Pharmacie', 'الصيدلية'],
        ])->map(fn ($s) => Service::create(['name_fr' => $s[0], 'name_ar' => $s[1]]));

        $categories = collect([
            ['Médecine interne', 'الطب الداخلي', '#0B5FA5', 'stethoscope'],
            ['Anatomie', 'علم التشريح', '#8A3B4F', 'bone'],
            ['Physiologie', 'علم وظائف الأعضاء', '#2E6F95', 'activity'],
            ['Pédiatrie', 'طب الأطفال', '#9A5B13', 'baby'],
            ['Pharmacologie', 'علم الأدوية', '#12806E', 'pill'],
            ['Anatomopathologie', 'علم التشريح المرضي', '#5B4A9E', 'microscope'],
            ['Cardiologie', 'طب القلب', '#B23A48', 'heart-pulse'],
            ['Gynécologie-obstétrique', 'طب النساء والتوليد', '#3D7A3A', 'baby'],
            ['Urgences et réanimation', 'الاستعجالات والإنعاش', '#C2410C', 'siren'],
            ['Soins infirmiers', 'التمريض', '#0E7490', 'syringe'],
        ])->mapWithKeys(fn ($c) => [$c[0] => Category::create([
            'name_fr' => $c[0], 'name_ar' => $c[1], 'slug' => Str::slug($c[0]), 'color' => $c[2], 'icon' => $c[3],
        ])]);

        $books = [
            ['Médecine interne', 'Harrison. Principes de médecine interne', 'J. Loscalzo, A. Fauci, D. Kasper et al.', '21e édition', 2022, 'fr', 5, 'Rayon A-01'],
            ['Médecine interne', 'Le Kit de médecine interne', 'Collectif', '3e édition', 2021, 'fr', 3, 'Rayon A-02'],
            ['Médecine interne', "Davidson's Principles and Practice of Medicine", 'I. Penman, S. Ralston et al.', '24th edition', 2022, 'en', 2, 'Rayon A-03'],
            ['Anatomie', "Atlas d'anatomie humaine", 'F. H. Netter', '8e édition', 2023, 'fr', 4, 'Rayon B-01'],
            ['Anatomie', 'Gray\'s Anatomy for Students', 'R. Drake, W. Vogl, A. Mitchell', '5th edition', 2023, 'en', 2, 'Rayon B-02'],
            ['Anatomie', 'Anatomie clinique', 'P. Kamina', '5e édition', 2020, 'fr', 3, 'Rayon B-03'],
            ['Physiologie', 'Guyton et Hall. Physiologie médicale', 'J. E. Hall', '4e édition', 2021, 'fr', 3, 'Rayon B-10'],
            ['Physiologie', 'Physiologie humaine', 'D. Silverthorn', '7e édition', 2020, 'fr', 2, 'Rayon B-11'],
            ['Pédiatrie', 'Nelson. Traité de pédiatrie', 'R. Kliegman, J. St Geme', '21e édition', 2020, 'fr', 2, 'Rayon C-01'],
            ['Pédiatrie', 'Urgences pédiatriques', 'Collectif', '2e édition', 2019, 'fr', 2, 'Rayon C-02'],
            ['Pharmacologie', 'Rang et Dale. Pharmacologie', 'J. Ritter, R. Flower et al.', '9e édition', 2021, 'fr', 3, 'Rayon D-01'],
            ['Pharmacologie', 'Guide des médicaments', 'Collectif', '2024', 2024, 'fr', 4, 'Rayon D-02'],
            ['Anatomopathologie', 'Robbins Basic Pathology', 'V. Kumar, A. Abbas, J. Aster', '11th edition', 2022, 'en', 2, 'Rayon D-10'],
            ['Cardiologie', "Braunwald's Heart Disease", 'P. Libby, R. Bonow et al.', '12th edition', 2021, 'en', 2, 'Rayon E-01'],
            ['Cardiologie', "L'ECG sans peine", 'M. Hampton', '9e édition', 2019, 'fr', 3, 'Rayon E-02'],
            ['Gynécologie-obstétrique', 'Williams Obstetrics', 'F. Cunningham, K. Leveno et al.', '26th edition', 2022, 'en', 2, 'Rayon E-10'],
            ['Urgences et réanimation', 'Médecine d\'urgence', 'Collectif', '4e édition', 2022, 'fr', 3, 'Rayon F-01'],
            ['Urgences et réanimation', 'دليل الإسعافات الأولية', 'مجموعة مؤلفين', 'الطبعة الثانية', 2021, 'ar', 2, 'Rayon F-02'],
            ['Soins infirmiers', 'Soins infirmiers : fondements généraux', 'P. Potter, A. Perry', '5e édition', 2021, 'fr', 4, 'Rayon F-10'],
            ['Soins infirmiers', 'أساسيات التمريض', 'مجموعة مؤلفين', 'الطبعة الأولى', 2020, 'ar', 2, 'Rayon F-11'],
        ];

        $barcode = 0;
        $bookModels = collect($books)->map(function ($b) use ($categories, &$barcode) {
            $book = Book::create([
                'category_id' => $categories[$b[0]]->id,
                'title' => $b[1],
                'authors' => $b[2],
                'edition' => $b[3],
                'year' => $b[4],
                'language' => $b[5],
                'shelf_location' => $b[7],
                'publisher' => null,
                'description' => null,
            ]);
            for ($i = 0; $i < $b[6]; $i++) {
                $book->copies()->create([
                    'barcode' => sprintf('CHU-%06d', ++$barcode),
                    'status' => CopyStatus::Available,
                    'condition' => 'good',
                    'acquired_at' => now()->subMonths(rand(1, 36)),
                ]);
            }

            return $book;
        });

        $admin = User::create([
            'matricule' => 'ADM001', 'name' => 'Administrateur', 'email' => 'admin@chu.local',
            'password' => 'password', 'role' => 'admin', 'locale' => 'fr',
        ]);
        $agent = User::create([
            'matricule' => 'AGT001', 'name' => 'Karima Benali', 'email' => 'agent@chu.local',
            'password' => 'password', 'role' => 'agent', 'locale' => 'fr',
        ]);

        $readers = collect([
            ['LEC001', 'Dr Yacine Haddad', 'lecteur@chu.local', 'doctor', 0],
            ['LEC002', 'Dr Amina Khelifi', 'amina.khelifi@chu.local', 'resident', 1],
            ['LEC003', 'Sofiane Mansouri', 'sofiane.mansouri@chu.local', 'nurse', 2],
            ['LEC004', 'Nour El Houda Saidi', 'nour.saidi@chu.local', 'student', 5],
            ['LEC005', 'Dr Rachid Bouzid', 'rachid.bouzid@chu.local', 'doctor', 3],
            ['LEC006', 'Meriem Toumi', 'meriem.toumi@chu.local', 'staff', 7],
        ])->map(fn ($r) => User::create([
            'matricule' => $r[0], 'name' => $r[1], 'email' => $r[2], 'password' => 'password',
            'role' => 'reader', 'reader_type' => $r[3], 'service_id' => $services[$r[4]]->id, 'locale' => 'fr',
        ]));

        // Demo activity: an active loan, a validated reservation waiting for pickup,
        // pending reservations and an overdue loan, so every screen has something to show.
        $loan = fn (User $u, Book $b, int $daysAgo) => tap($b->copies()->where('status', 'available')->first(), function (Copy $copy) use ($u, $agent, $daysAgo) {
            $copy->update(['status' => CopyStatus::Loaned]);
            Loan::create([
                'user_id' => $u->id, 'copy_id' => $copy->id, 'loaned_by' => $agent->id,
                'loaned_at' => now()->subDays($daysAgo), 'due_at' => today()->subDays($daysAgo)->addDays(15),
            ]);
        });

        $loan($readers[0], $bookModels[3], 5);
        $loan($readers[1], $bookModels[6], 13);
        $loan($readers[2], $bookModels[10], 20);
        $loan($readers[4], $bookModels[13], 17);

        $validatedCopy = $bookModels[0]->copies()->where('status', 'available')->first();
        $validatedCopy->update(['status' => CopyStatus::Reserved]);
        Reservation::create([
            'user_id' => $readers[0]->id, 'book_id' => $bookModels[0]->id, 'copy_id' => $validatedCopy->id,
            'status' => ReservationStatus::Validated, 'validated_by' => $agent->id,
            'validated_at' => now()->subHours(3), 'pickup_deadline' => now()->addHours(45),
        ]);

        foreach ([[$readers[1], 8], [$readers[3], 11], [$readers[5], 18], [$readers[3], 4]] as [$u, $i]) {
            Reservation::create([
                'user_id' => $u->id, 'book_id' => $bookModels[$i]->id, 'status' => ReservationStatus::Pending,
                'created_at' => now()->subHours(rand(1, 20)),
            ]);
        }

        // Past history for the demo reader
        $old = $bookModels[14]->copies()->first();
        Loan::create([
            'user_id' => $readers[0]->id, 'copy_id' => $old->id, 'loaned_by' => $agent->id,
            'loaned_at' => now()->subDays(60), 'due_at' => today()->subDays(45),
            'returned_at' => now()->subDays(47), 'returned_to' => $agent->id, 'return_condition' => 'good',
        ]);
    }
}

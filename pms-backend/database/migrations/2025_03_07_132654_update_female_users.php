<?php

declare(strict_types=1);

use App\Enums\GenderType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class UpdateFemaleUsers extends Migration
{
    public function up(): void
    {
        $femalesUserNames = $this->getFemalesArray();

        $users = DB::table('users')->get();

        foreach ($users as $user) {
            $gender = isset($femalesUserNames[$user->name])
                ? GenderType::WOMEN->value
                : GenderType::MEN->value;

            DB::table('users')
                ->where('id', $user->id)
                ->update(['gender' => $gender]);
        }
    }

    public function down(): void {}

    private function getFemalesArray(): array
    {
        return array_flip([
            'Kseniia Titovskaia',
            'Anastasia Zhukovskaya',
            'Ekaterina Zaplatina',
            'Anna Lisovskaya',
            'Olga Grigoreva',
            'Rimma Nikolaeva',
            'Anastasia Kiseleva',
            'Marina Fedun',
            'Ekaterina Shorohova',
            'Ksenia Andriyuk',
            'Valentina Medvedeva',
            'Victoria Berdegulova',
            'Maria Protsko',
            'Daria Milyutina',
            'Diana Morozova',
            'Nadezhda Chistyakova',
            'Galina Chernysheva',
            'Albina Oblitsova',
            'Julia Popyrina',
            'Anna Prokopas',
            'Daria Pakhomova',
            'Ekaterina Mikolosyuk',
            'Maryam Bakirova',
            'Polina Egorova',
            'Anastasia Bekkerman',
            'Elizaveta Antonova',
            'Mariya Prus',
            'Anna Kepchikova',
            'Anastasiia Martynova',
            'Alisa Salangina',
            'Regina Ulanova',
            'Arina Velivetskaya',
            'Tory Levashova',
            'Julia Kharlamova',
            'Ekaterina Gorbacheva',
            'Ekaterina Mazur',
            'Anna Asmanova',
            'Marina Mantserova',
            'Darya Kolotilina',
            'Anastasia Shchergina',
            'Olesya Kraeva',
            'Darya Panchenko',
            'Olga Kirillova',
            'Anastasia Semiryazhko',
            'Julia Belaya',
            'Darina Efimova',
            'Evelina Pilyakova',
            'Polina Ieva',
            'Victoria Kuveneva',
            'Anna Getun',
            'Ekaterina Kalashnikova',
            'Anna Ludova',
            'Polina Balashenko',
            'Ekaterina Smetanina',
            'Eleonora Dedashko',
            'Daria Yakovleva',
            'Varvara Rafaelian',
            'Daria Gerasimchuk',
            'Ekaterina Kazakova',
            'Maria Yudina',
            'Liza Voziyanova',
            'Natalya Lee',
            'Svetlana Zhukovskaya',
            'Daria Ulkina',
            'Lida Pihora',
            'Ekaterina Alferova',
            'Anastasia Dmitrieva',
            'Natalia Nichick',
            'Olga Uglanova',
            'Natalia Sergushchenko',
            'Daria Stepanova',
            'Svetlana Khomko',
            'Elizaveta Lobanova',
            'Anna Shklyar',
            'Polina Makalova',
        ]);
    }
}

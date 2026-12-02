<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('matricule', 30)->nullable()->unique()->after('id');
            $table->string('phone', 20)->nullable()->after('email');
            $table->string('role', 10)->default('reader')->index()->after('phone');
            $table->string('reader_type', 20)->nullable()->after('role');
            $table->foreignId('service_id')->nullable()->after('reader_type')->constrained()->nullOnDelete();
            $table->string('locale', 2)->default('fr')->after('service_id');
            $table->boolean('is_active')->default(true)->after('locale');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('service_id');
            $table->dropColumn(['matricule', 'phone', 'role', 'reader_type', 'locale', 'is_active', 'deleted_at']);
        });
    }
};

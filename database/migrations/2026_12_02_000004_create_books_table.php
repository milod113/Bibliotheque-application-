<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('books', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('authors');
            $table->string('isbn', 20)->nullable()->unique();
            $table->string('publisher', 150)->nullable();
            $table->string('edition', 50)->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('language', 2)->default('fr');
            $table->unsignedSmallInteger('pages')->nullable();
            $table->text('description')->nullable();
            $table->string('cover_path')->nullable();
            $table->string('shelf_location', 50)->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['title', 'authors']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('books');
    }
};

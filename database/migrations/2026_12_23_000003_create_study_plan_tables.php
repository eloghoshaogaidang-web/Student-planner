<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('study_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('exam_type', 20);
            $table->string('exam_name', 100)->nullable();
            $table->date('exam_date');
            $table->string('target_result', 80)->nullable();
            $table->timestamps();
        });

        Schema::create('study_plan_subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('study_plan_id')->constrained()->cascadeOnDelete();
            $table->string('subject', 100);
            $table->string('difficulty', 30);
            $table->timestamps();

            $table->unique(['study_plan_id', 'subject']);
        });

        Schema::create('study_availabilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('study_plan_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('day_of_week');
            $table->time('starts_at');
            $table->time('ends_at');
            $table->timestamps();

            $table->unique(['study_plan_id', 'day_of_week']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('study_availabilities');
        Schema::dropIfExists('study_plan_subjects');
        Schema::dropIfExists('study_plans');
    }
};

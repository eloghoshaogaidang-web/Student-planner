<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assignments', function (Blueprint $table) {
            $table->dateTime('reminder_at')->nullable()->after('due_date');
            $table->index(['user_id', 'reminder_at']);
        });

    }

    public function down(): void
    {
        Schema::table('assignments', function (Blueprint $table) {
            $table->dropIndex(['user_id', 'reminder_at']);
            $table->dropColumn('reminder_at');
        });

    }
};

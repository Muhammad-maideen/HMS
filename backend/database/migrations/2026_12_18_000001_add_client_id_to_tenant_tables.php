<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $tables = ['categories', 'products', 'offers', 'combos', 'dining_tables', 'orders'];

        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName) && !Schema::hasColumn($tableName, 'client_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->string('client_id', 64)->nullable()->index()->after('id');
                });
            }
        }
    }

    public function down(): void
    {
        $tables = ['categories', 'products', 'offers', 'combos', 'dining_tables', 'orders'];

        foreach ($tables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'client_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->dropColumn('client_id');
                });
            }
        }
    }
};

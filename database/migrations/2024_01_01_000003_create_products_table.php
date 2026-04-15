<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->nullable()->constrained('users')->onDelete('cascade');
            $table->foreignId('category_id')->constrained('categories')->onDelete('restrict');
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->decimal('price', 10, 2);
            $table->string('brand');
            $table->string('color');
            $table->integer('stock_quantity');
            $table->string('main_image_url')->nullable();
            $table->enum('status', ['pending', 'approved', 'rejected', 'disabled'])->default('pending');
            $table->boolean('is_active')->default(true);
            $table->integer('views')->default(0);
            $table->decimal('average_rating', 3, 2)->nullable();
            $table->timestamps();
            
            $table->index('seller_id');
            $table->index('category_id');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};

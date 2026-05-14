<?php

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('inspire', function () {
    $this->comment(Illuminate\Foundation\Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('comments:clear', function () {
    DB::table('comments')->truncate();
    $this->info('Comments table emptied.');
})->purpose('Delete all rows from the comments table');

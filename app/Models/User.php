<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'email_verified_at',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Relasi ke siswa/anak yang dinaungi oleh akun orang tua ini.
     */
    public function children(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'parent_students', 'parent_user_id', 'student_id')
            ->withPivot(['relationship', 'is_primary', 'notes'])
            ->withTimestamps();
    }

    /**
     * Alias untuk relasi children() agar konsisten di seluruh modul.
     */
    public function students(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->children();
    }

    /**
     * Relasi ke data profil pegawai / guru.
     */
    public function employee(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Employee::class, 'user_id');
    }

    /**
     * Get the student profile associated with this user account (if student).
     */
    public function student(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(Student::class, 'user_id');
    }

    /**
     * Periksa apakah pengguna adalah guru yang aksesnya terbatas pada kelas/mapel binaannya saja.
     * Superadmin, Admin, Wakil Kurikulum, dan Kepala Jurusan memiliki akses penuh.
     */
    public function isRestrictedTeacher(): bool
    {
        return $this->hasRole('Guru') && !$this->hasAnyRole(['Superadmin', 'Admin', 'Wakil Kurikulum', 'Kepala Jurusan']);
    }

    /**
     * Pivot records parent_students.
     */
    public function parentStudents(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(ParentStudent::class, 'parent_user_id');
    }
}

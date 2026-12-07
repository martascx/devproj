using System;
using System.Collections.Generic;
using KeyController.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KeyController.Api.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<ActivityRegistry> ActivityRegistries { get; set; }

    public virtual DbSet<Employee> Employees { get; set; }

    public virtual DbSet<EmployeeLicense> EmployeeLicenses { get; set; }

    public virtual DbSet<License> Licenses { get; set; }

    public virtual DbSet<Request> Requests { get; set; }

    public virtual DbSet<Software> Softwares { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ActivityRegistry>(entity =>
        {
            entity.HasKey(e => e.RegistryId).HasName("PK__Activity__006876920E985B9F");

            entity.ToTable("ActivityRegistry");

            entity.Property(e => e.RegistryId).HasColumnName("RegistryID");
            entity.Property(e => e.Action).HasMaxLength(50);
            entity.Property(e => e.Details).HasMaxLength(255);
            entity.Property(e => e.EmployeeId).HasColumnName("EmployeeID");
            entity.Property(e => e.Entity).HasMaxLength(50);
            entity.Property(e => e.RegistryDate).HasColumnType("datetime");

            entity.HasOne(d => d.Employee).WithMany(p => p.ActivityRegistries)
                .HasForeignKey(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__ActivityR__Emplo__6383C8BA");
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(e => e.EmployeeId).HasName("PK__Employee__7AD04FF1AB42551F");

            entity.ToTable("Employee");

            entity.HasIndex(e => e.Email, "UQ__Employee__A9D10534D2669E21").IsUnique();

            entity.Property(e => e.EmployeeId).HasColumnName("EmployeeID");
            entity.Property(e => e.Department)
                .HasMaxLength(30)
                .IsUnicode(false);
            entity.Property(e => e.Email).HasMaxLength(100);
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.Name)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.Role).HasMaxLength(20);
        });

        modelBuilder.Entity<EmployeeLicense>(entity =>
        {
            entity.HasKey(e => e.EmployeeLicenseId).HasName("PK__Employee__968482E58997EC94");

            entity.ToTable("EmployeeLicense");

            entity.Property(e => e.EmployeeLicenseId).HasColumnName("EmployeeLicenseID");
            entity.Property(e => e.Email).HasMaxLength(100);
            entity.Property(e => e.EmployeeId).HasColumnName("EmployeeID");
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.LicenseId).HasColumnName("LicenseID");
            entity.Property(e => e.ProductKey)
                .HasMaxLength(64)
                .IsUnicode(false)
                .IsFixedLength();
            entity.Property(e => e.RequestId).HasColumnName("RequestID");

            entity.HasOne(d => d.Employee).WithMany(p => p.EmployeeLicenses)
                .HasForeignKey(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__EmployeeL__Emplo__5EBF139D");

            entity.HasOne(d => d.License).WithMany(p => p.EmployeeLicenses)
                .HasForeignKey(d => d.LicenseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__EmployeeL__Licen__5FB337D6");

            entity.HasOne(d => d.Request).WithMany(p => p.EmployeeLicenses)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__EmployeeL__Reque__60A75C0F");
        });

        modelBuilder.Entity<License>(entity =>
        {
            entity.HasKey(e => e.LicenseId).HasName("PK__License__72D600A21D8D020C");

            entity.ToTable("License");

            entity.Property(e => e.LicenseId).HasColumnName("LicenseID");
            entity.Property(e => e.SoftwareId).HasColumnName("SoftwareID");

            entity.HasOne(d => d.Software).WithMany(p => p.Licenses)
                .HasForeignKey(d => d.SoftwareId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__License__Softwar__59063A47");
        });

        modelBuilder.Entity<Request>(entity =>
        {
            entity.HasKey(e => e.RequestId).HasName("PK__Request__33A8519AD2155B65");

            entity.ToTable("Request");

            entity.Property(e => e.RequestId).HasColumnName("RequestID");
            entity.Property(e => e.AdminId).HasColumnName("AdminID");
            entity.Property(e => e.AdminJustification).HasMaxLength(255);
            entity.Property(e => e.ConclusionDate).HasColumnType("datetime");
            entity.Property(e => e.CreationDateTime)
                .HasDefaultValueSql("(sysutcdatetime())")
                .HasColumnType("datetime");
            entity.Property(e => e.EmployeeId).HasColumnName("EmployeeID");
            entity.Property(e => e.SoftwareId).HasColumnName("SoftwareID");
            entity.Property(e => e.Status).HasMaxLength(30);
            entity.Property(e => e.Urgency).HasMaxLength(10);
            entity.Property(e => e.UserJustification).HasMaxLength(255);

            entity.HasOne(d => d.Admin).WithMany(p => p.RequestAdmins)
                .HasForeignKey(d => d.AdminId)
                .HasConstraintName("FK__Request__AdminID__5441852A");

            entity.HasOne(d => d.Employee).WithMany(p => p.RequestEmployees)
                .HasForeignKey(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Request__Employe__52593CB8");

            entity.HasOne(d => d.Software).WithMany(p => p.Requests)
                .HasForeignKey(d => d.SoftwareId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Request__Softwar__534D60F1");
        });

        modelBuilder.Entity<Software>(entity =>
        {
            entity.HasKey(e => e.SoftwareId).HasName("PK__Software__25EDB8DC1052C958");

            entity.ToTable("Software");

            entity.Property(e => e.SoftwareId).HasColumnName("SoftwareID");
            entity.Property(e => e.Category).HasMaxLength(20);
            entity.Property(e => e.Company).HasMaxLength(20);
            entity.Property(e => e.Name).HasMaxLength(50);
            entity.Property(e => e.Version).HasMaxLength(10);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

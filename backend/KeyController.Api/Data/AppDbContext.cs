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
            entity.HasKey(e => e.RegistryId).HasName("PK__Activity__006876925C29AA58");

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
                .HasConstraintName("FK__ActivityR__Emplo__619B8048");
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(e => e.EmployeeId).HasName("PK__Employee__7AD04FF190DDF21B");

            entity.ToTable("Employee");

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
            entity.HasKey(e => e.EmployeeLicenseId).HasName("PK__Employee__968482E5133813B3");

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
                .HasConstraintName("FK__EmployeeL__Emplo__5CD6CB2B");

            entity.HasOne(d => d.License).WithMany(p => p.EmployeeLicenses)
                .HasForeignKey(d => d.LicenseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__EmployeeL__Licen__5DCAEF64");

            entity.HasOne(d => d.Request).WithMany(p => p.EmployeeLicenses)
                .HasForeignKey(d => d.RequestId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__EmployeeL__Reque__5EBF139D");
        });

        modelBuilder.Entity<License>(entity =>
        {
            entity.HasKey(e => e.LicenseId).HasName("PK__License__72D600A2E6C3658D");

            entity.ToTable("License");

            entity.Property(e => e.LicenseId).HasColumnName("LicenseID");
            entity.Property(e => e.SoftwareId).HasColumnName("SoftwareID");

            entity.HasOne(d => d.Software).WithMany(p => p.Licenses)
                .HasForeignKey(d => d.SoftwareId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__License__Softwar__571DF1D5");
        });

        modelBuilder.Entity<Request>(entity =>
        {
            entity.HasKey(e => e.RequestId).HasName("PK__Request__33A8519AB705D42C");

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

            entity.HasOne(d => d.Employee).WithMany(p => p.Requests)
                .HasForeignKey(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Request__Employe__5165187F");

            entity.HasOne(d => d.Software).WithMany(p => p.Requests)
                .HasForeignKey(d => d.SoftwareId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Request__Softwar__52593CB8");
        });

        modelBuilder.Entity<Software>(entity =>
        {
            entity.HasKey(e => e.SoftwareId).HasName("PK__Software__25EDB8DC75947439");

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

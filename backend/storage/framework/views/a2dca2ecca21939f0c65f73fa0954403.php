<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Certificat</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 40px;
            background: #f9f9f9;
        }
        .certificate {
            max-width: 800px;
            margin: 0 auto;
            padding: 60px;
            background: white;
            border: 10px solid #8b5cf6;
            text-align: center;
        }
        .certificate-header {
            font-size: 48px;
            color: #8b5cf6;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .certificate-subtitle {
            font-size: 20px;
            color: #666;
            margin-bottom: 40px;
        }
        .certificate-content {
            font-size: 18px;
            line-height: 1.8;
            color: #333;
            margin: 40px 0;
        }
        .student-name {
            font-size: 36px;
            color: #8b5cf6;
            font-weight: bold;
            margin: 20px 0;
        }
        .course-title {
            font-size: 24px;
            color: #333;
            font-weight: bold;
            margin: 20px 0;
        }
        .certificate-footer {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
            padding: 0 40px;
        }
        .signature-block {
            text-align: center;
        }
        .signature-line {
            border-top: 2px solid #333;
            width: 200px;
            margin: 10px auto;
        }
        .certificate-number {
            font-size: 12px;
            color: #999;
            margin-top: 40px;
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="certificate-header">CERTIFICAT</div>
        <div class="certificate-subtitle">de Réussite</div>
        
        <div class="certificate-content">
            Ce certificat atteste que
        </div>
        
        <div class="student-name"><?php echo e($user->name); ?></div>
        
        <div class="certificate-content">
            a complété avec succès le cours
        </div>
        
        <div class="course-title"><?php echo e($course->title); ?></div>
        
        <div class="certificate-content">
            Délivré le <?php echo e($issued_date); ?>

        </div>
        
        <div class="certificate-footer">
            <div class="signature-block">
                <div class="signature-line"></div>
                <div>Directeur Académique</div>
            </div>
            <div class="signature-block">
                <div class="signature-line"></div>
                <div>Professeur</div>
            </div>
        </div>
        
        <div class="certificate-number">
            N° <?php echo e($certificate->certificate_number); ?>

        </div>
    </div>
</body>
</html>
<?php /**PATH C:\Users\Lenovo\Downloads\elearning-platform\backend\resources\views/certificates/template.blade.php ENDPATH**/ ?>